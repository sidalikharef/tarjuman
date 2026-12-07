from __future__ import annotations

import importlib
from fastapi.testclient import TestClient


def _client(tmp_path, monkeypatch, auth_mode: str = "apikey") -> TestClient:
    db = tmp_path / "auth.db"
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", f"sqlite:///{db}")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "test-secret-0123456789abcdef0123456789abcdef")
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", auth_mode)
    from tarjuman_api.settings import Settings
    import tarjuman_api.settings as settings_mod
    import tarjuman_api.db as db_mod
    import tarjuman_api.models as models_mod
    import tarjuman_api.main as main_mod
    importlib.reload(db_mod)
    importlib.reload(models_mod)
    importlib.reload(main_mod)
    settings_mod.settings = Settings()
    db_mod.engine = db_mod.create_engine(settings_mod.settings.database_url, future=True, pool_pre_ping=True, connect_args={"check_same_thread": False})
    db_mod.SessionLocal.configure(bind=db_mod.engine)
    main_mod.engine = db_mod.engine
    main_mod.Base.metadata.create_all(bind=db_mod.engine)
    return TestClient(main_mod.app)


def _register(client: TestClient, email: str, workspace: str) -> dict:
    r = client.post("/v1/auth/register", json={"email": email, "password": "password123", "name": email, "workspace_name": workspace})
    assert r.status_code == 200, r.text
    return r.json()


def test_register_login_refresh_logout(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    reg = _register(client, "owner@example.com", "Acme")
    access = reg["tokens"]["access_token"]
    refresh = reg["tokens"]["refresh_token"]

    me = client.get("/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "owner@example.com"
    assert me.json()["role"] == "owner"

    rotated = client.post("/v1/auth/refresh", json={"refresh_token": refresh})
    assert rotated.status_code == 200
    assert rotated.json()["refresh_token"] != refresh

    reused = client.post("/v1/auth/refresh", json={"refresh_token": refresh})
    assert reused.status_code == 401

    login = client.post("/v1/auth/login", json={"email": "owner@example.com", "password": "password123"})
    assert login.status_code == 200
    bad = client.post("/v1/auth/login", json={"email": "owner@example.com", "password": "wrong"})
    assert bad.status_code == 401

    logout = client.post("/v1/auth/logout", json={"refresh_token": login.json()["refresh_token"]})
    assert logout.status_code == 200
    after = client.post("/v1/auth/refresh", json={"refresh_token": login.json()["refresh_token"]})
    assert after.status_code == 401


def test_api_key_creation_and_revocation(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    reg = _register(client, "keys@example.com", "Keys")
    auth = {"Authorization": f"Bearer {reg['tokens']['access_token']}"}

    created = client.post("/v1/api-keys", json={"name": "ci", "scopes": "*"}, headers=auth)
    assert created.status_code == 200
    key = created.json()["key"]
    key_id = created.json()["id"]

    listed = client.get("/v1/api-keys", headers=auth)
    assert listed.status_code == 200
    assert any(k["id"] == key_id for k in listed.json())

    assert client.get("/v1/meetings", headers={"x-api-key": key}).status_code == 200

    assert client.delete(f"/v1/api-keys/{key_id}", headers=auth).status_code == 200
    assert client.get("/v1/meetings", headers={"x-api-key": key}).status_code == 401


def test_tenant_isolation(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    a = _register(client, "a@example.com", "Tenant A")
    b = _register(client, "b@example.com", "Tenant B")
    ha = {"Authorization": f"Bearer {a['tokens']['access_token']}"}
    hb = {"Authorization": f"Bearer {b['tokens']['access_token']}"}

    meeting = client.post("/v1/meetings", json={"title": "A private"}, headers=ha)
    assert meeting.status_code == 200
    meeting_id = meeting.json()["id"]

    assert client.get("/v1/meetings", headers=hb).json() == []
    assert client.get(f"/v1/meetings/{meeting_id}", headers=hb).status_code == 404
    assert client.get(f"/v1/meetings/{meeting_id}/transcript", headers=hb).status_code == 404
    audio = client.post(f"/v1/meetings/{meeting_id}/audio", files={"file": ("a.wav", b"RIFF0000", "audio/wav")}, headers=hb)
    assert audio.status_code == 404

    key = client.post("/v1/api-keys", json={"name": "a-key"}, headers=ha)
    assert key.status_code == 200
    key_id = key.json()["id"]
    assert client.delete(f"/v1/api-keys/{key_id}", headers=hb).status_code == 404
    assert client.get("/v1/api-keys", headers=hb).json() == []

    job = client.post("/v1/summarize", json={"meeting_id": meeting_id, "text": "hello"}, headers=ha)
    assert job.status_code == 200
