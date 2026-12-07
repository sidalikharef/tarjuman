import os
import tempfile
import importlib
from fastapi.testclient import TestClient


def test_health_and_meeting_crud(monkeypatch, tmp_path):
    db = tmp_path / "test.db"
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", f"sqlite:///{db}")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "test-secret-0123456789abcdef0123456789abcdef")
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", "apikey")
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
    client = TestClient(main_mod.app)

    r = client.get('/health')
    assert r.status_code == 200
    assert r.json()['ok'] is True

    reg = client.post('/v1/auth/register', json={'email':'demo@example.com','password':'password123','workspace_name':'Demo WS'})
    assert reg.status_code == 200
    auth = {'Authorization': f"Bearer {reg.json()['tokens']['access_token']}"}
    r = client.post('/v1/meetings', json={'title':'Demo','source_language':'en','target_language':'it'}, headers=auth)
    assert r.status_code == 200
    m = r.json()
    assert m['title'] == 'Demo'

    r = client.get('/v1/meetings', headers=auth)
    assert r.status_code == 200
    assert any(x['id']==m['id'] for x in r.json())

    r = client.post('/v1/translate', json={'text':'Hello','source_language':'en','target_language':'it'}, headers=auth)
    assert r.status_code in (200,503)
