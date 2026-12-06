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
    rate_limit_per_minute: int = 120
    request_timeout_seconds: int = 60


settings = Settings()
