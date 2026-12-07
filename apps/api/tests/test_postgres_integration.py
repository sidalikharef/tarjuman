from __future__ import annotations

import os
import importlib
import pytest
from fastapi.testclient import TestClient


@pytest.mark.skipif(not os.environ.get("TARJUMAN_TEST_POSTGRES_URL"), reason="TARJUMAN_TEST_POSTGRES_URL not set")
def test_postgres_admin_auth_and_tenant_isolation(monkeypatch):
    url = os.environ["TARJUMAN_TEST_POSTGRES_URL"]
    monkeypatch.setenv("TARJUMAN_API_DATABASE_URL", url)
    monkeypatch.setenv("TARJUMAN_API_REGISTRATION_ENABLED", "true")
    monkeypatch.setenv("TARJUMAN_API_AUTH_MODE", "apikey")
    monkeypatch.setenv("TARJUMAN_API_JWT_SECRET", "pg-test-secret-0123456789abcdef0123456789abcdef")
    from tarjuman_api.settings import Settings
    import tarjuman_api.settings as settings_mod
    import tarjuman_api.db as db_mod
    import tarjuman_api.models as models_mod
    import tarjuman_api.main as main_mod
    settings_mod.settings = Settings()
    importlib.reload(db_mod); importlib.reload(models_mod); importlib.reload(main_mod)
    db_mod.engine = db_mod.create_engine(settings_mod.settings.database_url, future=True, pool_pre_ping=True)
    db_mod.SessionLocal.configure(bind=db_mod.engine)
    main_mod.engine = db_mod.engine
    main_mod.Base.metadata.drop_all(bind=db_mod.engine)
    main_mod.Base.metadata.create_all(bind=db_mod.engine)
    main_mod.ensure_schema()
    c = TestClient(main_mod.app)

    reg = c.post('/v1/auth/register', json={'email':'pg-admin@example.com','password':'password123','workspace_name':'PG'})
    assert reg.status_code == 200
    tok = reg.json()['tokens']['access_token']
    assert c.get('/v1/admin/stats', headers={'Authorization': f'Bearer {tok}'}).status_code == 403

    db = db_mod.SessionLocal()
    try:
        from tarjuman_api.models import User
        from sqlalchemy import select
        u = db.scalar(select(User).where(User.email == 'pg-admin@example.com'))
        u.platform_role = 'SUPER_ADMIN'
        db.add(u); db.commit()
    finally:
        db.close()

    assert c.get('/v1/admin/stats', headers={'Authorization': f'Bearer {tok}'}).status_code == 200
    m = c.post('/v1/meetings', json={'title':'PG private'}, headers={'Authorization': f'Bearer {tok}'})
    assert m.status_code == 200
    mid = m.json()['id']

    other = c.post('/v1/auth/register', json={'email':'pg-other@example.com','password':'password123','workspace_name':'Other'})
    otok = other.json()['tokens']['access_token']
    assert c.get(f'/v1/meetings/{mid}', headers={'Authorization': f'Bearer {otok}'}).status_code == 404
