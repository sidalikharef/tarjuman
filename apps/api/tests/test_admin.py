from __future__ import annotations

from fastapi.testclient import TestClient


def _client(tmp_path, monkeypatch):
    db = tmp_path / "admin.db"
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", f"sqlite:///{db}")
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", "apikey")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "test-secret-0123456789abcdef0123456789abcdef")
    from tarjuman_api.settings import Settings
    import tarjuman_api.settings as settings_mod
    import tarjuman_api.db as db_mod
    import tarjuman_api.models as models_mod
    import tarjuman_api.main as main_mod
    import importlib
    settings_mod.settings = Settings()
    importlib.reload(db_mod)
    importlib.reload(models_mod)
    importlib.reload(main_mod)
    db_mod.engine = db_mod.create_engine(settings_mod.settings.database_url, future=True, pool_pre_ping=True, connect_args={"check_same_thread": False})
    db_mod.SessionLocal.configure(bind=db_mod.engine)
    main_mod.engine = db_mod.engine
    main_mod.Base.metadata.create_all(bind=db_mod.engine)
    return TestClient(main_mod.app), db_mod


def _register(client, email, workspace):
    r = client.post("/v1/auth/register", json={"email": email, "password": "password123", "workspace_name": workspace})
    assert r.status_code == 200, r.text
    return r.json()


def test_admin_endpoints_require_platform_role(tmp_path, monkeypatch):
    client, db_mod = _client(tmp_path, monkeypatch)
    reg = _register(client, "user@example.com", "WS")
    auth = {"Authorization": f"Bearer {reg['tokens']['access_token']}"}
    r = client.get("/v1/admin/stats", headers=auth)
    assert r.status_code == 403

    db = db_mod.SessionLocal()
    try:
        from tarjuman_api.models import User
        u = db.get(User, reg['user']['id'])
        u.platform_role = 'SUPER_ADMIN'
        db.add(u); db.commit()
    finally:
        db.close()

    r = client.get("/v1/admin/stats", headers=auth)
    assert r.status_code == 200
    assert r.json()["users"] >= 1


def test_suspended_user_cannot_refresh_or_use_session(tmp_path, monkeypatch):
    client, db_mod = _client(tmp_path, monkeypatch)
    reg = _register(client, "suspend@example.com", "WS2")
    admin = _register(client, "admin@example.com", "AdminWS")
    db = db_mod.SessionLocal()
    try:
        from tarjuman_api.models import User
        a = db.get(User, admin['user']['id'])
        a.platform_role = 'SUPER_ADMIN'
        db.add(a); db.commit()
    finally:
        db.close()
    admin_auth = {"Authorization": f"Bearer {admin['tokens']['access_token']}"}
    r = client.patch(f"/v1/admin/users/{reg['user']['id']}", headers=admin_auth, json={"is_active": False})
    assert r.status_code == 200
    r = client.get('/v1/auth/me', headers={"Authorization": f"Bearer {reg['tokens']['access_token']}"})
    assert r.status_code == 401
    r = client.post('/v1/auth/refresh', json={'refresh_token': reg['tokens']['refresh_token']})
    assert r.status_code == 401
