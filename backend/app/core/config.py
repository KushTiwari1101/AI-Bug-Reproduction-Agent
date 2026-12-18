"""Load settings from environment variables and an optional .env file."""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/app/core/config.py -> repository root is three levels up.
REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    """Values come from the process environment, then from the repo .env file."""

    model_config = SettingsConfigDict(
        env_file=REPO_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    app_name: str = "AI Bug Reproduction Agent"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    cors_origins: str = "http://localhost:5173"
    cors_origin_regex: str = ""

    database_url: str = "postgresql+psycopg://bugagent:bugagent@localhost:5432/bugagent"
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/1"

    screenshot_dir: str = "storage/screenshots"

    supabase_url: str = ""
    supabase_storage_key: str = ""
    supabase_storage_bucket: str = "bug-evidence"

    llm_api_base: str = "https://api.openai.com/v1"
    llm_api_key: str = ""
    llm_model: str = "gpt-4o-mini"

    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    def screenshot_path(self) -> Path:
        path = Path(self.screenshot_dir)
        if not path.is_absolute():
            path = REPO_ROOT / path
        return path


settings = Settings()
