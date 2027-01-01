"""UltraF playground backend.

Endpoint: POST /api/playground

Request (JSON):
    code     str   Python source that defines a top-level `app = Application(...)`.
    method   str   GET | POST | PUT | PATCH | DELETE (default GET).
    path     str   Route to dispatch, e.g. "/hello/ada".
    body     str?  Optional request body. JSON text is sent as JSON.
    headers  dict? Optional headers. Only an allowlist is forwarded.

Response (JSON, HTTP 200 when the request itself is valid):
    {
      "ok": true,            # false when the user's code or route failed
      "status": 200,         # HTTP status returned by the route
      "headers": {...},
      "body": ...,           # parsed JSON when the response is JSON, else text
      "latencyMs": 1.23,     # time spent inside the route
      "logs": "...",         # captured print() output (truncated)
      "framework": {"name": "ultraf-api", "version": "1.0.0"},
      "error": null | {"type": "validation|runtime|timeout|resource|internal",
                       "message": "...", "line": 12}
    }

Input problems (bad JSON, oversized input, bad method or path) return HTTP 400 with the
same envelope. Rate-limited clients get HTTP 429 with Retry-After.

Execution model: the user's code is checked with an AST validator, then run in a
separate Python process with memory and CPU limits and a hard wall-clock timeout. The
request is dispatched through UltraF's in-process TestClient, so no socket is opened.
This is defense in depth. Vercel recommends Vercel Sandbox for running untrusted code, and
`execute()` is the single place to swap that in.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler
from importlib import metadata

FRAMEWORK_NAME = "ultraf-api"
try:
    FRAMEWORK_VERSION = metadata.version(FRAMEWORK_NAME)
except metadata.PackageNotFoundError:  # pragma: no cover - only when not installed
    FRAMEWORK_VERSION = "unknown"

MAX_BODY_BYTES = 32 * 1024
MAX_CODE_CHARS = 16 * 1024
MAX_REQUEST_BODY_CHARS = 4 * 1024
MAX_PATH_CHARS = 512
MAX_HEADERS = 20
ALLOWED_METHODS = frozenset({"GET", "POST", "PUT", "PATCH", "DELETE"})
ALLOWED_HEADERS = frozenset({"accept", "content-type", "authorization", "x-request-id"})
PATH_PATTERN = re.compile(r"^/[A-Za-z0-9_\-./{}:%?=&+~]*$")

EXECUTION_TIMEOUT_S = 4.0
RATE_LIMIT_REQUESTS = 30
RATE_LIMIT_WINDOW_S = 60.0

_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


# --------------------------------------------------------------------------- #
# Sandboxed runner. Executed as `python -I -c RUNNER_SOURCE` in a child process.
# It reads one JSON payload from stdin and writes one JSON result to stdout.
# --------------------------------------------------------------------------- #
RUNNER_SOURCE = r'''
import ast
import builtins
import io
import json
import resource
import sys
import time
import traceback

PLAYGROUND_FILE = "<playground>"
MB = 1024 * 1024
ALLOWED_IMPORTS = frozenset({
    "ultraf", "json", "typing", "dataclasses", "datetime", "math", "re", "uuid",
    "enum", "decimal", "itertools", "functools", "collections", "string", "base64",
    "hashlib", "hmac", "secrets", "asyncio", "__future__",
})
BLOCKED_NAMES = frozenset({
    "eval", "exec", "compile", "open", "input", "globals", "locals", "vars",
    "getattr", "setattr", "delattr", "breakpoint", "exit", "quit", "help", "__import__",
})
SAFE_DUNDERS = frozenset({
    "__name__", "__init__", "__post_init__", "__str__", "__repr__", "__eq__", "__hash__",
    "__len__", "__iter__", "__next__", "__getitem__", "__enter__", "__exit__", "__call__",
})


class Rejected(Exception):
    def __init__(self, message, line=None):
        super().__init__(message)
        self.line = line


def apply_limits():
    resource.setrlimit(resource.RLIMIT_AS, (1024 * MB, 1024 * MB))
    resource.setrlimit(resource.RLIMIT_CPU, (5, 5))
    resource.setrlimit(resource.RLIMIT_FSIZE, (MB, MB))
    resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))


def check_module(name, line):
    top = name.split(".")[0]
    if top not in ALLOWED_IMPORTS:
        raise Rejected("Import of '" + top + "' is not available in the playground.", line)


def validate(tree):
    for node in ast.walk(tree):
        line = getattr(node, "lineno", None)
        if isinstance(node, ast.Import):
            for alias in node.names:
                check_module(alias.name, line)
        elif isinstance(node, ast.ImportFrom):
            if node.level:
                raise Rejected("Relative imports are not available in the playground.", line)
            check_module(node.module or "", line)
        elif isinstance(node, ast.Attribute):
            if node.attr.startswith("__") and node.attr not in SAFE_DUNDERS:
                raise Rejected("Access to '" + node.attr + "' is not allowed in the playground.", line)
        elif isinstance(node, ast.Name):
            if node.id in BLOCKED_NAMES:
                raise Rejected("'" + node.id + "' is not available in the playground.", line)
            if node.id.startswith("__") and node.id not in SAFE_DUNDERS:
                raise Rejected("Access to '" + node.id + "' is not allowed in the playground.", line)


def guarded_import(name, globals=None, locals=None, fromlist=(), level=0):
    if level:
        raise ImportError("Relative imports are not available in the playground.")
    top = name.split(".")[0]
    if top not in ALLOWED_IMPORTS:
        raise ImportError("Import of '" + top + "' is not available in the playground.")
    return builtins.__import__(name, globals, locals, fromlist, level)


def error(kind, message, line=None, name=None):
    return {"ok": False, "error": {"type": kind, "message": message, "line": line, "name": name}}


def user_line(exc):
    for frame in traceback.extract_tb(exc.__traceback__):
        if frame.filename == PLAYGROUND_FILE:
            return frame.lineno
    return None


def adopt_import_paths(payload):
    # The parent process found UltraF-API through its own sys.path (the serverless bundle
    # location is not on the child's path because the child runs with -I and env={}).
    for entry in payload.get("sys_path") or []:
        if isinstance(entry, str) and entry and entry not in sys.path:
            sys.path.append(entry)


def run(payload):
    code = payload["code"]
    try:
        tree = ast.parse(code, filename=PLAYGROUND_FILE, mode="exec")
        validate(tree)
    except SyntaxError as exc:
        return error("validation", "Syntax error: " + str(exc.msg), exc.lineno)
    except Rejected as exc:
        return error("validation", str(exc), exc.line)

    try:
        from ultraf import Application, TestClient
    except ImportError:
        return error("internal", "UltraF-API could not be loaded in the playground runtime.")

    safe_builtins = {k: v for k, v in vars(builtins).items() if k not in BLOCKED_NAMES}
    safe_builtins["__import__"] = guarded_import
    namespace = {"__name__": "__playground__", "__builtins__": safe_builtins}
    try:
        exec(compile(tree, PLAYGROUND_FILE, "exec"), namespace)
    except Exception as exc:
        return error("runtime", type(exc).__name__ + ": " + str(exc), user_line(exc), type(exc).__name__)

    app = namespace.get("app")
    if not isinstance(app, Application):
        return error("validation", "Define `app = Application(...)` at the top level of your code.")

    kwargs = {}
    headers = dict(payload.get("headers") or {})
    body = payload.get("body")
    if body:
        try:
            kwargs["json"] = json.loads(body)
        except ValueError:
            kwargs["content"] = body
    if headers:
        kwargs["headers"] = headers

    started = time.perf_counter()
    try:
        response = TestClient(app).request(payload["method"], payload["path"], **kwargs)
    except Exception as exc:
        return error("runtime", type(exc).__name__ + ": " + str(exc), user_line(exc), type(exc).__name__)
    latency_ms = (time.perf_counter() - started) * 1000.0

    response_headers = {str(k).lower(): str(v) for k, v in dict(response.headers).items()}
    content_type = response_headers.get("content-type", "")
    text = response.text
    parsed = text
    if "json" in content_type:
        try:
            parsed = json.loads(text)
        except ValueError:
            parsed = text
    return {
        "ok": True,
        "status": response.status_code,
        "headers": response_headers,
        "body": parsed,
        "latencyMs": round(latency_ms, 3),
    }


def main():
    payload = json.loads(sys.stdin.read())
    adopt_import_paths(payload)
    apply_limits()
    captured = io.StringIO()
    real_stdout = sys.stdout
    sys.stdout = captured
    try:
        result = run(payload)
    except Exception:
        result = error("internal", "The playground hit an internal error.")
    finally:
        sys.stdout = real_stdout
    result["logs"] = captured.getvalue()[:4000]
    sys.__stdout__.write(json.dumps(result, default=str))
    sys.__stdout__.flush()


if __name__ == "__main__":
    main()
'''


# --------------------------------------------------------------------------- #
# Parent-side logic (validation, rate limiting, execution, envelope).
# --------------------------------------------------------------------------- #
class InputError(ValueError):
    pass


def validate_request(data: object) -> dict:
    """Normalise and validate a playground request. Raises InputError with a user-facing message."""
    if not isinstance(data, dict):
        raise InputError("Request body must be a JSON object.")

    code = data.get("code")
    if not isinstance(code, str) or not code.strip():
        raise InputError("`code` is required and must be a non-empty string.")
    if len(code) > MAX_CODE_CHARS:
        raise InputError(f"`code` is larger than {MAX_CODE_CHARS} characters.")

    method = str(data.get("method") or "GET").upper()
    if method not in ALLOWED_METHODS:
        raise InputError(f"`method` must be one of {', '.join(sorted(ALLOWED_METHODS))}.")

    path = data.get("path") or "/"
    if not isinstance(path, str) or not path.startswith("/"):
        raise InputError("`path` must be a string that starts with '/'.")
    if len(path) > MAX_PATH_CHARS or not PATH_PATTERN.match(path):
        raise InputError("`path` contains characters that are not allowed.")
    if any(segment in (".", "..") for segment in path.split("?")[0].split("/")):
        raise InputError("`path` must not contain '.' or '..' segments.")

    body = data.get("body")
    if body is not None:
        if not isinstance(body, str):
            raise InputError("`body` must be a string.")
        if len(body) > MAX_REQUEST_BODY_CHARS:
            raise InputError(f"`body` is larger than {MAX_REQUEST_BODY_CHARS} characters.")

    headers_in = data.get("headers") or {}
    if not isinstance(headers_in, dict):
        raise InputError("`headers` must be an object.")
    if len(headers_in) > MAX_HEADERS:
        raise InputError(f"At most {MAX_HEADERS} headers are allowed.")
    headers: dict[str, str] = {}
    for key, value in headers_in.items():
        if not isinstance(key, str) or not isinstance(value, str):
            raise InputError("Header names and values must be strings.")
        name = key.lower()
        if name not in ALLOWED_HEADERS:
            raise InputError(f"Header '{key}' is not allowed. Allowed: {', '.join(sorted(ALLOWED_HEADERS))}.")
        if len(value) > 256:
            raise InputError(f"Header '{key}' is too long.")
        headers[name] = value

    return {"code": code, "method": method, "path": path, "body": body, "headers": headers}


def check_rate_limit(client_key: str, now: float | None = None) -> float | None:
    """Sliding-window limit per client. Returns seconds to wait when limited, else None.

    Note: state is per serverless instance. It bounds abuse within an instance; a shared
    store (for example Vercel KV) is needed for a hard global limit.
    """
    now = time.monotonic() if now is None else now
    bucket = _rate_buckets[client_key]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_S:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_REQUESTS:
        return max(0.0, RATE_LIMIT_WINDOW_S - (now - bucket[0]))
    bucket.append(now)
    if len(_rate_buckets) > 10_000:  # keep memory bounded
        _rate_buckets.clear()
    return None


def _error(kind: str, message: str, line: int | None = None) -> dict:
    return {"ok": False, "error": {"type": kind, "message": message, "line": line}}


def with_import_paths(request: dict) -> dict:
    """Attach the parent's importable directories so the child can load UltraF-API."""
    paths = [p for p in sys.path if isinstance(p, str) and p and os.path.isdir(p)]
    return {**request, "sys_path": paths}


def execute(request: dict) -> dict:
    """Run a validated request in an isolated child process and return the result envelope."""
    workdir = tempfile.mkdtemp(prefix="uf-playground-")
    try:
        proc = subprocess.run(
            [sys.executable, "-I", "-c", RUNNER_SOURCE],
            input=json.dumps(with_import_paths(request)),
            capture_output=True,
            text=True,
            timeout=EXECUTION_TIMEOUT_S,
            cwd=workdir,
            env={},
            start_new_session=True,
        )
    except subprocess.TimeoutExpired:
        return _error("timeout", f"Execution exceeded {EXECUTION_TIMEOUT_S:.0f} seconds and was stopped.")
    finally:
        shutil.rmtree(workdir, ignore_errors=True)

    if proc.returncode < 0:
        signum = -proc.returncode
        if signum == 24:  # SIGXCPU
            return _error("resource", "CPU limit exceeded.")
        if signum == 25:  # SIGXFSZ
            return _error("resource", "Output size limit exceeded.")
        if signum == 9:  # SIGKILL, usually the memory limit
            return _error("resource", "Memory limit exceeded.")
        return _error("internal", "The playground process stopped unexpectedly.")

    try:
        return json.loads(proc.stdout)
    except ValueError:
        return _error("internal", "The playground returned an unreadable result.")


def build_envelope(result: dict) -> dict:
    envelope = {
        "ok": bool(result.get("ok")),
        "status": result.get("status"),
        "headers": result.get("headers", {}),
        "body": result.get("body"),
        "latencyMs": result.get("latencyMs"),
        "logs": result.get("logs", ""),
        "framework": {"name": FRAMEWORK_NAME, "version": FRAMEWORK_VERSION},
        "error": result.get("error"),
    }
    return envelope


def _client_key(headers, client_address) -> str:
    forwarded = headers.get("x-forwarded-for", "")
    raw = forwarded.split(",")[0].strip() or client_address[0]
    return hashlib.sha256(raw.encode()).hexdigest()[:16]  # never store raw IPs


def handle_post(raw: bytes, headers, client_address) -> tuple[int, dict, dict]:
    """Core request handler, separated from HTTP plumbing so it can be tested directly."""
    extra: dict[str, str] = {}
    key = _client_key(headers, client_address)
    wait = check_rate_limit(key)
    if wait is not None:
        extra["Retry-After"] = str(int(wait) + 1)
        return 429, _error("rate_limited", "Too many playground requests. Try again shortly."), extra

    if len(raw) > MAX_BODY_BYTES:
        return 413, _error("validation", "Request is too large."), extra
    try:
        data = json.loads(raw or b"null")
    except ValueError:
        return 400, _error("validation", "Request body must be valid JSON."), extra
    try:
        request = validate_request(data)
    except InputError as exc:
        return 400, _error("validation", str(exc)), extra

    envelope = build_envelope(execute(request))
    _log(key, envelope)
    return 200, envelope, extra


def _log(key: str, envelope: dict) -> None:
    record = {
        "event": "playground.execute",
        "client": key,
        "ok": envelope["ok"],
        "status": envelope["status"],
        "latencyMs": envelope["latencyMs"],
        "error": (envelope["error"] or {}).get("type"),
    }
    print(json.dumps(record), file=sys.stderr, flush=True)


class handler(BaseHTTPRequestHandler):  # Vercel Python runtime entrypoint
    server_version = "UltraF-Playground"

    def _send(self, status: int, payload: dict, extra: dict | None = None) -> None:
        body = json.dumps(payload, default=str).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for name, value in (extra or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):  # noqa: N802 - BaseHTTPRequestHandler naming
        self._send(
            200,
            {
                "status": "ok",
                "framework": {"name": FRAMEWORK_NAME, "version": FRAMEWORK_VERSION},
                "limits": {
                    "maxCodeChars": MAX_CODE_CHARS,
                    "timeoutSeconds": EXECUTION_TIMEOUT_S,
                    "rateLimit": f"{RATE_LIMIT_REQUESTS}/{int(RATE_LIMIT_WINDOW_S)}s",
                },
            },
        )

    def do_POST(self):  # noqa: N802
        try:
            length = int(self.headers.get("content-length", "0"))
        except ValueError:
            length = -1
        if length < 0:
            self._send(400, _error("validation", "Invalid Content-Length."))
            return
        if length > MAX_BODY_BYTES:
            self._send(413, _error("validation", "Request is too large."))
            return
        raw = self.rfile.read(length) if length else b""
        status, payload, extra = handle_post(raw, self.headers, self.client_address)
        self._send(status, payload, extra)

    def log_message(self, format, *args):  # noqa: A002 - keep default signature
        return  # request logging is done by _log() without request bodies
