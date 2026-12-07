from __future__ import annotations

import importlib
from fastapi.testclient import TestClient


def _client(tmp_path, monkeypatch) -> TestClient:
    db = tmp_path / "jobs.db"
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", f"sqlite:///{db}")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "test-secret-0123456789abcdef0123456789abcdef")
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", "apikey")
    monkeypatch.setenv("TARJUMAN_API_JOBS_EAGER", "true")
    from tarjuman_api.settings import Settings
    import tarjuman_api.settings as settings_mod
    import tarjuman_api.db as db_mod
    import tarjuman_api.models as models_mod
    import tarjuman_api.main as main_mod
    settings_mod.settings = Settings()
    importlib.reload(db_mod)
    importlib.reload(models_mod)
    importlib.reload(main_mod)
    db_mod.engine = db_mod.create_engine(settings_mod.settings.database_url, future=True, pool_pre_ping=True, connect_args={"check_same_thread": False})
    db_mod.SessionLocal.configure(bind=db_mod.engine)
    main_mod.engine = db_mod.engine
    main_mod.Base.metadata.create_all(bind=db_mod.engine)
    return TestClient(main_mod.app)


def _register(client: TestClient, email: str, workspace: str) -> dict:
    r = client.post("/v1/auth/register", json={"email": email, "password": "password123", "workspace_name": workspace})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['tokens']['access_token']}"}


def test_translate_job_runs_real_inference(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    auth = _register(client, "worker@example.com", "Workers")
    meeting = client.post("/v1/meetings", json={"title": "Worker", "source_language": "en", "target_language": "it"}, headers=auth).json()
    job = client.post(
        "/v1/jobs",
        json={"kind": "translate", "meeting_id": meeting["id"], "input": {"text": "Hello, how are you?", "source_language": "en", "target_language": "it"}},
        headers=auth,
    )
    assert job.status_code == 200
    data = job.json()
    assert data["status"] == "completed"
    assert data["progress"] == 100
    assert "ciao" in (data["output"].get("text") or "").lower()


def test_job_idempotency_and_cancel(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    auth = _register(client, "idem@example.com", "Idem")
    first = client.post(
        "/v1/jobs",
        json={"kind": "translate", "input": {"text": "Good morning", "target_language": "it"}, "idempotency_key": "same"},
        headers=auth,
    ).json()
    second = client.post(
        "/v1/jobs",
        json={"kind": "translate", "input": {"text": "Different text", "target_language": "it"}, "idempotency_key": "same"},
        headers=auth,
    ).json()
    assert first["id"] == second["id"]
    cancelled = client.post(f"/v1/jobs/{first['id']}/cancel", headers=auth)
    assert cancelled.status_code == 200
    assert cancelled.json()["cancel_requested"] is True


def test_job_tenant_isolation(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    a = _register(client, "ja@example.com", "Job A")
    b = _register(client, "jb@example.com", "Job B")
    job = client.post("/v1/jobs", json={"kind": "translate", "input": {"text": "Hi", "target_language": "it"}}, headers=a).json()
    assert client.get(f"/v1/jobs/{job['id']}", headers=b).status_code == 404
    assert client.post(f"/v1/jobs/{job['id']}/cancel", headers=b).status_code == 404
