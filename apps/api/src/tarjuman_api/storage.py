from __future__ import annotations

from pathlib import Path

from .settings import settings


class LocalStorage:
    def __init__(self, root: str | None = None):
        self.root = Path(root or (Path(__file__).resolve().parents[4] / "build" / "api-storage"))
        self.root.mkdir(parents=True, exist_ok=True)

    def put_bytes(self, key: str, data: bytes) -> str:
        path = self.root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return str(path)

    def path_for(self, key: str) -> Path:
        return self.root / key


storage = LocalStorage()
