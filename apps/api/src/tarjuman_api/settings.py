from pydantic import field_validator, model_validator

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TARJUMAN_API_", env_file=".env", extra="ignore")

    app_name: str = "Tarjuman API"
    version: str = "0.1.0"
    env: str = "development"
    host: str = "0.0.0.0"
    port: int = 8000
    database_url: str = "postgresql+psycopg://tarjuman:tarjuman@localhost:5432/tarjuman"
    redis_url: str = "redis://localhost:6379/0"
    storage_endpoint: str = "http://localhost:9000"
    storage_bucket: str = "tarjuman-recordings"
    storage_access_key: str = ""
    storage_secret_key: str = ""
    storage_region: str = "us-east-1"
    storage_secure: bool = False
    auth_mode: str = "dev"
    default_workspace: str = "default"
    jwt_secret: str = "dev-only-change-me-jwt-secret-0123456789abcdef"
    access_token_minutes: int = 30
    refresh_token_days: int = 14
    rate_limit_per_minute: int = 120
    request_timeout_seconds: int = 60
    job_time_limit_seconds: int = 600
    jobs_eager: bool = False
    cors_origins: str = "https://tarjuman.sidalikharef.cc,https://api-tarjuman.sidalikharef.cc,https://admin-tarjuman.sidalikharef.cc,http://localhost:3000,http://localhost:3602,http://127.0.0.1:3602,http://localhost:5173,tauri://localhost"
    max_upload_bytes: int = 200 * 1024 * 1024
    public_api_base_url: str = "https://api-tarjuman.sidalikharef.cc"
    max_active_jobs_per_workspace: int = 10
    registration_enabled: bool = False
    expose_dev_tokens: bool = False

    @field_validator("jwt_secret")
    @classmethod
    def _validate_jwt_secret(cls, v: str, info) -> str:
        if len(v.encode("utf-8")) < 32:
            raise ValueError("JWT secret must be at least 32 bytes; set TARJUMAN_API_JWT_SECRET")
        return v

    @model_validator(mode="after")
    def _require_production_secret(self):
        if self.env == "production" and "dev-only" in self.jwt_secret:
            raise ValueError("TARJUMAN_API_JWT_SECRET must be set in production")
        return self


settings = Settings()
