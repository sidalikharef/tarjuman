FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libgomp1 && rm -rf /var/lib/apt/lists/*

COPY apps/api/pyproject.toml /app/apps/api/pyproject.toml
COPY apps/api/alembic.ini /app/apps/api/alembic.ini
COPY apps/api/alembic /app/apps/api/alembic
COPY apps/api/src /app/apps/api/src
COPY apps/engine/src /app/apps/engine/src
COPY linux/cicada /app/linux/cicada

RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir \
    fastapi uvicorn[standard] pydantic pydantic-settings sqlalchemy alembic psycopg[binary] redis python-multipart httpx boto3 orjson \
    PyJWT argon2-cffi email-validator celery[redis] faster-whisper argostranslate

ENV PYTHONPATH=/app/apps/api/src:/app/apps/engine/src:/app/linux
WORKDIR /app/apps/api
EXPOSE 8000
CMD ["uvicorn", "tarjuman_api.main:app", "--host", "0.0.0.0", "--port", "8000"]
