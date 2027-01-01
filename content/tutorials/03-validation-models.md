---
title: Models and validation
description: Describe request bodies as typed models and validate them before your handler runs.
order: 3
---

# Models and validation

Request bodies are untrusted input. UltraF models describe the shape you expect, so invalid data is
rejected before it reaches your code. This lesson uses the `models.py` file from the framework's
`examples/database` app.

## Objective

Define a request model and validate incoming JSON with it.

## Define a model

```python
from ultraf.models import BaseModel, Field

class NoteCreate(BaseModel):
    title: str = Field(...)
    body: str = ""

class Note(NoteCreate):
    id: int | None = None
```

`NoteCreate` requires a `title` and defaults `body` to an empty string. `Note` extends it with an
optional `id` that the database fills in.

## Validate a request

Inside a handler, validate the parsed JSON body:

```python
data = NoteCreate.model_validate(await request.json())
```

If the body is missing `title`, validation fails and the request does not reach your database code.
Convert the validated model back to a plain dictionary with `model_dump()` when you need to return it:

```python
return {"id": cursor.lastrowid, **data.model_dump()}
```

## Checkpoint

- You can declare required and optional fields.
- You can validate a request body with `model_validate`.
- You can subclass a model to add server-assigned fields such as `id`.

For the full set of field constraints, read the [validation reference](/docs/validation) and the
[models reference](/docs/api-reference/models).
