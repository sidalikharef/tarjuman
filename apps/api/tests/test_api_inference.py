import os
import tempfile
import importlib
from fastapi.testclient import TestClient


def _client(tmp_path, monkeypatch):
    db = tmp_path / "test.db"
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", f"sqlite:///{db}")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "test-secret-0123456789abcdef0123456789abcdef")
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", "dev")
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


def test_translate_real_local_model(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    r = client.post('/v1/translate', json={'text': 'Hello, how are you?', 'source_language': 'en', 'target_language': 'it'})
    assert r.status_code == 200
    data = r.json()
    assert data['provider'] == 'local'
    assert 'ciao' in data['text'].lower()


def test_transcribe_real_local_model(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    audio = open('linux/tests/voiceprint-clip.wav', 'rb').read()
    r = client.post('/v1/transcribe', files={'file': ('clip.wav', audio, 'audio/wav')}, data={'language': 'en'})
    assert r.status_code == 200
    data = r.json()
    assert 'q4' in data['text'].lower()
    assert len(data.get('segments') or []) >= 1
