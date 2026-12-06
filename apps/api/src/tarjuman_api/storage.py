from __future__ import annotations

from pathlib import Path
from typing import Protocol

from .settings import settings


class Storage(Protocol):
    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str: ...
    def get_bytes(self, key: str) -> bytes: ...


class LocalStorage:
    def __init__(self, root: str | None = None):
        self.root = Path(root or (Path(__file__).resolve().parents[4] / "build" / "api-storage"))
        self.root.mkdir(parents=True, exist_ok=True)

    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str:
        path = self.root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return str(path)

    def get_bytes(self, key: str) -> bytes:
        return (self.root / key).read_bytes()

    def path_for(self, key: str) -> Path:
        return self.root / key


class S3Storage:
    def __init__(self):
        import boto3
        self.bucket = settings.storage_bucket
        self.client = boto3.client(
            "s3",
            endpoint_url=settings.storage_endpoint,
            aws_access_key_id=settings.storage_access_key,
            aws_secret_access_key=settings.storage_secret_key,
            region_name=settings.storage_region,
        )

    def ensure_bucket(self) -> None:
        try:
            self.client.head_bucket(Bucket=self.bucket)
        except Exception:
            self.client.create_bucket(Bucket=self.bucket)

    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str:
        self.ensure_bucket()
        self.client.put_object(Bucket=self.bucket, Key=key, Body=data, ContentType=content_type)
        return f"s3://{self.bucket}/{key}"

    def get_bytes(self, key: str) -> bytes:
        obj = self.client.get_object(Bucket=self.bucket, Key=key)
        return obj["Body"].read()


def get_storage():
    if settings.storage_access_key and settings.storage_secret_key and settings.storage_endpoint:
        try:
            return S3Storage()
        except Exception:
            return LocalStorage()
    return LocalStorage()


storage = get_storage()
