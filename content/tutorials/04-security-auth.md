---
title: Authentication
description: Issue signed tokens at login and protect routes by reading the bearer token.
order: 4
---

# Authentication

This lesson walks through the framework's `examples/authentication` app: a login route that issues a
signed JWT, and a protected route that reads it back.

## Objective

Hash passwords, issue a bearer token on login, and reject requests without a valid token.

## Hash and verify passwords

The example stores only a password hash, never the password itself:

```python
from ultraf.security import hash_password, verify_password

passwords = {"ada": hash_password("correct horse battery staple")}

def check_password(username: str, password: str) -> bool:
    encoded = passwords.get(username)
    return bool(encoded and verify_password(password, encoded))
```

## Issue and read tokens

A `JWT` helper signs and verifies tokens with a secret:

```python
from ultraf.security import JWT

tokens = JWT(SECRET)

def issue_token(username: str) -> str:
    return tokens.encode({"sub": username}, expires_in=3600)

def current_user(token: str) -> str | None:
    try:
        return tokens.decode(token).get("sub")
    except ValueError:
        return None
```

> **Warning:** The example secret is for demonstration only. Load the real secret from the
> environment, as described in lesson 07.

## Protect a route

The login route returns a token, and the protected route checks the `Authorization` header:

```python
@router.get("/me")
def me(request):
    token = request.headers.get("authorization", "").removeprefix("Bearer ")
    username = current_user(token)
    if not username:
        raise HTTPException(401, "Invalid token")
    return {"username": username}
```

## Checkpoint

- Login returns `{"access_token": ..., "token_type": "bearer"}` for valid credentials.
- `GET /auth/me` with `Authorization: Bearer <token>` returns the username.
- A missing or invalid token gets a `401`.

See the [security reference](/docs/security) and the [authentication guide](/docs/authentication) for
the complete options.
