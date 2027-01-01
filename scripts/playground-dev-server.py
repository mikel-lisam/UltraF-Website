"""Local development server for the playground backend.

Serves the same handler that Vercel runs (api/playground.py) on 127.0.0.1:8001.
Next.js proxies /api/playground to it when PLAYGROUND_DEV_URL is set, so the browser
only ever makes same-origin requests.

Usage (from the repo root, with requirements.txt installed):
    python scripts/playground-dev-server.py
"""

import importlib.util
import pathlib
import sys
from http.server import ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parents[1]


def load_handler():
    spec = importlib.util.spec_from_file_location("playground", ROOT / "api" / "playground.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.handler


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8001
    server = ThreadingHTTPServer(("127.0.0.1", port), load_handler())
    print(f"playground dev server on http://127.0.0.1:{port}", flush=True)
    server.serve_forever()
