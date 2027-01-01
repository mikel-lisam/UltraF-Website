---
title: Production deployment
description: Load settings from the environment, add security headers, expose health probes and ship a container.
order: 7
---

# Production deployment

This final lesson follows the framework's `examples/production` app, which is set up for running in
a container behind a load balancer.

## Objective

Configure the app from the environment, add production middleware, and expose health endpoints for
orchestrators.

## Load settings from the environment

```python
from ultraf.configuration import Settings

settings = Settings.from_env(
    app_name="ultraf-production",
    debug=False,
    host="0.0.0.0",
    port=8000,
)
```

`from_env` reads `ULTRAF_`-prefixed environment variables, such as `ULTRAF_SECRET_KEY` and
`ULTRAF_ENVIRONMENT`, and falls back to the defaults in code. Keep secrets out of the code and inject
them at runtime. The full list of variables is in
the [environment variables reference](/docs/environment-variables).

## Harden the application

```python
from ultraf import Application
from ultraf.middleware import SecurityHeadersMiddleware, RequestIDMiddleware

app = Application(title=settings.app_name, debug=settings.debug)
app.add_middleware(RequestIDMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
```

Debug mode stays off in production. Security headers and request IDs are added to every response.

## Health endpoints

Expose separate liveness and readiness probes, so the orchestrator can restart a stuck process
without taking a healthy one out of rotation:

```python
@app.get("/health/live")
def live():
    return {"status": "alive"}

@app.get("/health/ready")
def ready():
    return {"status": "ready"}
```

## Run in a container

The example ships a `Dockerfile` and `compose.yaml`. Build and run it with:

```bash
docker compose -f examples/production/compose.yaml up --build
```

Read the [deployment guide](/docs/deployment), the [Docker guide](/docs/docker), and the
[Kubernetes guide](/docs/kubernetes) for platform-specific details.

## Checkpoint

- The app reads its settings from the environment.
- Debug is off, and responses include security headers and a request ID.
- `/health/live` and `/health/ready` respond for your orchestrator's probes.
