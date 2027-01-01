"""Tests for the playground backend, run against the real ultraf-api package.

Run from the repo root with the requirements installed:
    python -m unittest discover -s tests/python -v
"""

import importlib.util
import json
import pathlib
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from unittest import mock

ROOT = pathlib.Path(__file__).resolve().parents[2]

_spec = importlib.util.spec_from_file_location("playground", ROOT / "api" / "playground.py")
playground = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(playground)

HELLO = '''
from ultraf import Application

app = Application(title="Hello World")

@app.get("/")
def index():
    return {"message": "Hello from UltraF!"}

@app.get("/hello/{name}")
def hello(name: str):
    return {"message": f"Hello, {name}!"}
'''


def run(code, method="GET", path="/", body=None, headers=None):
    request = playground.validate_request(
        {"code": code, "method": method, "path": path, "body": body, "headers": headers or {}}
    )
    return playground.build_envelope(playground.execute(request))


class HappyPath(unittest.TestCase):
    def test_hello_route_returns_real_response(self):
        result = run(HELLO, path="/hello/ada")
        self.assertTrue(result["ok"])
        self.assertEqual(result["status"], 200)
        self.assertEqual(result["body"], {"message": "Hello, ada!"})
        self.assertIsNone(result["error"])
        self.assertIsNotNone(result["latencyMs"])
        self.assertEqual(result["framework"]["name"], "ultraf-api")

    def test_json_body_is_sent_as_json(self):
        code = '''
from ultraf import Application
app = Application()

@app.post("/echo")
async def echo(request):
    return {"received": await request.json()}
'''
        result = run(code, method="POST", path="/echo", body='{"a": 1}', headers={"content-type": "application/json"})
        self.assertEqual(result["status"], 201)  # framework default for POST
        self.assertEqual(result["body"], {"received": {"a": 1}})

    def test_validation_model_rejects_bad_input_with_framework_422(self):
        code = '''
from ultraf import Application, BaseModel, Field

class NoteCreate(BaseModel):
    title: str = Field(...)
    body: str = ""

app = Application()

@app.post("/notes")
async def create(request):
    data = NoteCreate.model_validate(await request.json())
    return {"title": data.title, "body": data.body}
'''
        ok = run(code, method="POST", path="/notes", body='{"title": "hi"}')
        self.assertEqual(ok["status"], 201)  # framework default for POST
        self.assertEqual(ok["body"], {"title": "hi", "body": ""})
        bad = run(code, method="POST", path="/notes", body="{}")
        self.assertTrue(bad["ok"])
        self.assertEqual(bad["status"], 422)

    def test_http_exception_is_a_valid_response(self):
        code = '''
from ultraf import Application, HTTPException
app = Application()

@app.get("/missing")
def missing():
    raise HTTPException(404, "Note not found")
'''
        result = run(code, path="/missing")
        self.assertTrue(result["ok"])
        self.assertEqual(result["status"], 404)
        self.assertEqual(result["body"], {"detail": "Note not found"})

    def test_print_output_is_captured_in_logs(self):
        code = HELLO + '\nprint("building app")\n'
        result = run(code, path="/hello/x")
        self.assertIn("building app", result["logs"])
        self.assertEqual(result["status"], 200)

    def test_allowed_import_works(self):
        code = '''
import json
from ultraf import Application
app = Application()

@app.get("/j")
def j():
    return {"v": json.dumps({"x": 1})}
'''
        self.assertEqual(run(code, path="/j")["body"], {"v": '{"x": 1}'})


class Rejections(unittest.TestCase):
    def assertValidationError(self, result, contains=None):
        self.assertFalse(result["ok"])
        self.assertEqual(result["error"]["type"], "validation")
        if contains:
            self.assertIn(contains, result["error"]["message"])

    def test_disallowed_import_is_rejected(self):
        self.assertValidationError(run("import os\napp = None\n"), "'os'")

    def test_disallowed_from_import_is_rejected(self):
        self.assertValidationError(run("from subprocess import run\n"), "'subprocess'")

    def test_open_is_rejected(self):
        self.assertValidationError(run("f = open('/etc/passwd')\n"), "'open'")

    def test_eval_is_rejected(self):
        self.assertValidationError(run("eval('1+1')\n"), "'eval'")

    def test_dunder_escape_is_rejected(self):
        code = "x = ().__class__.__bases__[0].__subclasses__()\n"
        self.assertValidationError(run(code), "__subclasses__")

    def test_dunder_import_name_is_rejected(self):
        self.assertValidationError(run("m = __import__('os')\n"), "__import__")

    def test_syntax_error_reports_line(self):
        result = run("x = 1\ndef broken(:\n")
        self.assertValidationError(result, "Syntax error")
        self.assertEqual(result["error"]["line"], 2)

    def test_missing_app_is_a_validation_error(self):
        self.assertValidationError(run("x = 1\n"), "Define `app")

    def test_route_exception_does_not_leak_traceback(self):
        code = '''
from ultraf import Application
app = Application()

@app.get("/boom")
def boom():
    raise RuntimeError("kaboom")
'''
        result = run(code, path="/boom")
        self.assertFalse(result["ok"])
        self.assertEqual(result["error"]["type"], "runtime")
        self.assertIn("kaboom", result["error"]["message"])
        self.assertEqual(result["error"]["line"], 7)  # the line that raised, in the user's code
        self.assertNotIn('File "', json.dumps(result))

    def test_infinite_loop_is_stopped_by_timeout(self):
        result = run("while True:\n    pass\n")
        self.assertFalse(result["ok"])
        self.assertEqual(result["error"]["type"], "timeout")


class InputValidation(unittest.TestCase):
    def test_accepts_minimal_request(self):
        request = playground.validate_request({"code": "app = None"})
        self.assertEqual(request["method"], "GET")
        self.assertEqual(request["path"], "/")

    def test_rejects_bad_method(self):
        with self.assertRaises(playground.InputError):
            playground.validate_request({"code": "x", "method": "TRACE"})

    def test_rejects_bad_path(self):
        for path in ["hello", "/../etc", "/a/./b", "/a b", "/x;rm", "/a/.."]:
            with self.subTest(path=path), self.assertRaises(playground.InputError):
                playground.validate_request({"code": "x", "path": path})

    def test_rejects_oversized_code(self):
        with self.assertRaises(playground.InputError):
            playground.validate_request({"code": "x" * (playground.MAX_CODE_CHARS + 1)})

    def test_rejects_disallowed_header(self):
        with self.assertRaises(playground.InputError):
            playground.validate_request({"code": "x", "headers": {"Host": "evil"}})

    def test_rejects_non_object(self):
        with self.assertRaises(playground.InputError):
            playground.validate_request(["code"])

    def test_rate_limit_blocks_after_quota(self):
        key = "test-key-rate"
        playground._rate_buckets.pop(key, None)
        for _ in range(playground.RATE_LIMIT_REQUESTS):
            self.assertIsNone(playground.check_rate_limit(key, now=1000.0))
        self.assertIsNotNone(playground.check_rate_limit(key, now=1000.0))
        self.assertIsNone(playground.check_rate_limit(key, now=1000.0 + playground.RATE_LIMIT_WINDOW_S + 1))


class HttpLayer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), playground.handler)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def url(self):
        return f"http://127.0.0.1:{self.port}/api/playground"

    def post(self, payload: bytes):
        req = urllib.request.Request(self.url(), data=payload, method="POST",
                                     headers={"content-type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                return resp.status, json.loads(resp.read()), resp.headers
        except urllib.error.HTTPError as err:
            return err.code, json.loads(err.read()), err.headers

    def test_health(self):
        with urllib.request.urlopen(self.url(), timeout=10) as resp:
            body = json.loads(resp.read())
            self.assertEqual(resp.status, 200)
            self.assertEqual(body["status"], "ok")
            self.assertEqual(resp.headers["Cache-Control"], "no-store")

    def test_post_executes_route(self):
        payload = json.dumps({"code": HELLO, "path": "/hello/grace"}).encode()
        status, body, _ = self.post(payload)
        self.assertEqual(status, 200)
        self.assertTrue(body["ok"])
        self.assertEqual(body["body"], {"message": "Hello, grace!"})

    def test_invalid_json_is_400(self):
        status, body, _ = self.post(b"{not json")
        self.assertEqual(status, 400)
        self.assertEqual(body["error"]["type"], "validation")

    def test_oversized_body_is_413(self):
        status, body, _ = self.post(b"x" * (playground.MAX_BODY_BYTES + 1))
        self.assertEqual(status, 413)

    def test_rate_limited_client_gets_429_with_retry_after(self):
        key = playground._client_key({}, ("127.0.0.1", 0))
        playground._rate_buckets.pop(key, None)
        with mock.patch.object(playground, "execute", return_value={"ok": True, "status": 200,
                                                                    "headers": {}, "body": None,
                                                                    "latencyMs": 0.1, "logs": ""}):
            for _ in range(playground.RATE_LIMIT_REQUESTS):
                status, _, _ = self.post(json.dumps({"code": "app = None"}).encode())
                self.assertEqual(status, 200)
            status, body, headers = self.post(json.dumps({"code": "app = None"}).encode())
        self.assertEqual(status, 429)
        self.assertIsNotNone(headers.get("Retry-After"))
        self.assertEqual(body["error"]["type"], "rate_limited")


class ImportPathHandoff(unittest.TestCase):
    """The child must load UltraF-API from the paths the parent hands over.

    The child runs with -S (no site-packages), the same situation as a serverless bundle
    where the framework is only on the parent's sys.path. A stub framework stands in for
    the real package so the test proves which copy was imported.
    """

    STUB = """
class Application:
    def __init__(self, *args, **kwargs):
        pass

class _Response:
    status_code = 200
    headers = {"content-type": "application/json"}
    text = '{"stub": true}'

class TestClient:
    def __init__(self, app):
        self.app = app

    def request(self, method, path, **kwargs):
        return _Response()
"""

    def test_child_loads_framework_from_handed_over_path(self):
        with tempfile.TemporaryDirectory() as tmp:
            pkg = pathlib.Path(tmp) / "ultraf"
            pkg.mkdir()
            (pkg / "__init__.py").write_text(self.STUB)
            request = {
                "code": "from ultraf import Application\napp = Application()\n",
                "method": "GET",
                "path": "/",
                "body": None,
                "headers": {},
                "sys_path": [tmp],
            }
            proc = subprocess.run(
                [sys.executable, "-I", "-S", "-c", playground.RUNNER_SOURCE],
                input=json.dumps(request),
                capture_output=True,
                text=True,
                timeout=30,
                cwd=tmp,
                env={},
            )
            result = json.loads(proc.stdout)
        self.assertTrue(result["ok"], result)
        self.assertEqual(result["body"], {"stub": True})

    def test_parent_sends_its_import_paths(self):
        request = playground.validate_request({"code": "app = None", "method": "GET", "path": "/"})
        with tempfile.TemporaryDirectory() as tmp:
            with mock.patch.object(sys, "path", [tmp, "/does/not/exist"] + sys.path):
                paths = playground.with_import_paths(request)["sys_path"]
                self.assertIn(tmp, paths)
                self.assertNotIn("/does/not/exist", paths)
                self.assertTrue(all(isinstance(p, str) and pathlib.Path(p).is_dir() for p in paths))


if __name__ == "__main__":
    unittest.main()
