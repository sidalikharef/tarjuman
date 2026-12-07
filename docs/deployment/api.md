# API deployment

The FastAPI service is in `apps/api` and runs with PostgreSQL, Redis (Celery broker and rate-limit backend) and optional S3-compatible storage.

## Local stack

```bash
cp infra/docker/env.api.example .env
docker compose -f infra/docker/compose.api.yml up -d postgres redis
cd apps/api && TARJUMAN_API_DATABASE_URL=postgresql+psycopg://tarjuman:tarjuman@localhost:5432/tarjuman PYTHONPATH=src:../../linux ../../linux/.venv-ai/bin/python -m alembic upgrade head
```

The API, Celery worker, PostgreSQL and Redis can run together:

```bash
docker compose -f infra/docker/compose.api.yml up -d --build
```

MinIO is optional (`--profile storage`) because some registries block its image. Without it the local filesystem storage provider is used; the `api` and `worker` services share the `api_storage` volume.

## Environment

| Variable | Purpose |
| --- | --- |
| `TARJUMAN_API_DATABASE_URL` | PostgreSQL DSN |
| `TARJUMAN_API_REDIS_URL` | Redis DSN |
| `TARJUMAN_API_JWT_SECRET` | At least 32 random bytes; required in production |
| `TARJUMAN_API_AUTH_MODE` | `apikey`, `dev` or `user` |
| `TARJUMAN_API_STORAGE_*` | S3 endpoint, bucket and credentials |
| `TARJUMAN_API_JOB_TIME_LIMIT_SECONDS` | Celery hard time limit |

Only the API port is published. PostgreSQL and Redis stay on the internal Docker network.

## Migrations

```bash
cd apps/api
TARJUMAN_API_DATABASE_URL=... PYTHONPATH=src alembic upgrade head
```

## Backups

```bash
docker exec docker-postgres-1 pg_dump -U tarjuman tarjuman > backup.sql
docker exec docker-postgres-1 pg_restore -U tarjuman -d tarjuman < backup.sql
```

Copy the `api_storage` volume or the configured S3 bucket alongside database backups.

## Workers

`worker` runs `celery -A tarjuman_api.tasks worker`. Scale with `--concurrency`. Transcription is CPU-heavy; GPU inference needs the engine's GPU environment documented in `linux/AGENTS.md`.

## Tests

```bash
pytest -q apps/api/tests/test_auth.py apps/api/tests/test_jobs.py
```

Inference tests need the local AI environment; auth and job queue tests run against SQLite and PostgreSQL.
