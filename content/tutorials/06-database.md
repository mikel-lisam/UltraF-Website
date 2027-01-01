---
title: Database
description: Connect to a database, create tables at startup, and write and read rows in a route.
order: 6
---

# Database

This lesson builds a small notes API on top of the framework's `examples/database` app. It uses the
models from lesson 03 and a database connection opened per request.

## Objective

Create a table on startup, then insert and read rows from route handlers.

## Set up at startup

Run setup once when the application starts:

```python
@app.on_event("startup")
async def startup():
    await setup_database()
```

`setup_database` lives in the example's `database.py` and creates the `notes` table if needed.

## Write a row

Validate the body with the model from lesson 03, then insert it:

```python
@app.post("/notes", methods=["POST"])
async def create_note(request):
    data = NoteCreate.model_validate(await request.json())
    connection = engine.connect()
    try:
        cursor = await connection.execute(
            "INSERT INTO notes(title, body) VALUES (?, ?)", (data.title, data.body)
        )
        return {"id": cursor.lastrowid, **data.model_dump()}
    finally:
        await connection.close()
```

Parameters are passed separately (`?` placeholders), never formatted into the SQL string.

## Read rows

```python
@app.get("/notes/{note_id:int}")
async def get_note(note_id: int):
    connection = engine.connect()
    try:
        row = await connection.fetchone(
            "SELECT id, title, body FROM notes WHERE id = ?", (note_id,)
        )
        if row is None:
            raise HTTPException(404, "Note not found")
        return dict(row)
    finally:
        await connection.close()
```

Always close the connection in a `finally` block, so an exception cannot leak it.

## Checkpoint

- The table exists after startup.
- `POST /notes` stores a note and returns its `id`.
- `GET /notes/{id}` returns the note, or `404` when it does not exist.

For connection settings and migrations, see the [database guide](/docs/database).
