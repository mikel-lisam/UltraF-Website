---
title: Routing
description: Define routes with decorators, path parameters and typed converters, and group them with routers.
order: 2
---

# Routing

Routes map HTTP methods and paths to Python functions. This lesson builds on the app from
lesson 01 and shows how to group routes into routers.

## Objective

Understand path parameters, typed converters, and `APIRouter` prefixes, as used in the framework's
`examples/authentication` and `examples/database` apps.

## Decorators

Each HTTP verb has a decorator on the application (`app.get`, `app.post`, and so on):

```python
@app.get("/")
def index():
    return {"message": "Hello from UltraF!"}
```

Returning a `dict` or `list` produces a JSON response.

## Path parameters

Wrap a name in braces to capture it. UltraF passes the captured value to your function:

```python
@app.get("/hello/{name}")
def hello(name: str):
    return {"message": f"Hello, {name}!"}
```

Add a converter after a colon to constrain the type. The `database` example uses an integer id:

```python
@app.get("/notes/{note_id:int}")
async def get_note(note_id: int):
    ...
```

## Grouping with routers

An `APIRouter` collects related routes and gives them a shared prefix. The authentication example
mounts its `/auth` routes this way:

```python
from ultraf.routing import APIRouter

router = APIRouter(prefix="/auth")

@router.post("/login", methods=["POST"])
async def login(request):
    ...
```

In the application module, attach the router:

```python
from ultraf import Application
from routes import router

app = Application(title="Authentication example")
app.include_router(router)
```

> **Note:** Routers keep each feature in its own module, which makes larger apps easier to test.
> See the [routing reference](/docs/routing) for the full set of options.

## Checkpoint

- You can add a `GET` route with a path parameter.
- You can give a parameter an `int` converter.
- You can group related routes under a router with a prefix and mount it on the app.
