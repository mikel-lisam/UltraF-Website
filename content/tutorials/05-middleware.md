---
title: Middleware
description: Wrap every request with request IDs, CORS and your own timing middleware.
order: 5
---

# Middleware

Middleware runs around every request. It can add headers, measure time, or reject traffic before a
route handler runs. This lesson uses the framework's `examples/middleware` app.

## Objective

Write a custom middleware class and register it alongside the built-in ones.

## Write a middleware

A middleware subclasses `BaseMiddleware`, and receives the request and a `call_next` function:

```python
import time
from ultraf.middleware import BaseMiddleware

class RequestTimer(BaseMiddleware):
    async def __call__(self, request, call_next):
        started = time.perf_counter()
        response = await call_next(request)
        response.headers["x-example-time"] = str(time.perf_counter() - started)
        return response
```

Call `call_next` to continue to the route, then change the response on the way back out.

## Register middleware

Add middleware to the application. Middleware registered first is the outermost layer:

```python
from ultraf import Application
from ultraf.middleware import CORSMiddleware, RequestIDMiddleware
from middleware import RequestTimer

app = Application(title="Middleware example")
app.add_middleware(RequestIDMiddleware)
app.add_middleware(RequestTimer)
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])
```

`allow_origins` limits which browser origins may call the API. Use an explicit list rather than a
wildcard for anything public.

## Checkpoint

- Every response carries an `x-example-time` header.
- Requests from `http://localhost:5173` receive CORS headers.
- You can write a middleware class and register it with `add_middleware`.

Continue to the [middleware reference](/docs/middleware) for built-in options.
