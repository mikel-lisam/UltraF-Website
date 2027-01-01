---
title: Getting started
description: Install UltraF, run your first app, and call it with curl in under two minutes.
order: 1
---

# Getting started

In this lesson you install UltraF, run the smallest useful app, and call it over HTTP.
It takes about two minutes.

## Objective

Run the `hello-world` framework example and get a JSON response back from a real server.

## Install

UltraF is published on PyPI. Install it into a virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate
pip install ultraf-api
```

The tutorials track framework version **1.0.1**, the version pinned in this site's `ultraf.lock`.

## Write the app

Create `main.py`. This is the same file as the framework's `examples/hello-world`:

```python
from ultraf import Application

app = Application(title="Hello World")

@app.get("/")
def index():
    return {"message": "Hello from UltraF!"}

@app.get("/hello/{name}")
def hello(name: str):
    return {"message": f"Hello, {name}!"}

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    from ultraf.server import run_sync
    run_sync(app)
```

## Run it

Start the development server from the same directory:

```bash
ultraf dev main:app
```

Then, from a second terminal, call it:

```bash
curl http://localhost:8000/hello/world
```

You should see:

```json
{"message": "Hello, world!"}
```

> **Tip:** `python main.py` also works, because the file calls `run_sync(app)` when it is executed directly.

## Checkpoint

- `GET /` returns a greeting.
- `GET /hello/{name}` returns a personalised greeting. The `{name}` segment is a path parameter.
- `GET /health` returns `{"status": "ok"}`, which is the shape load balancers expect.

Next, lesson 02 covers routing in depth.
