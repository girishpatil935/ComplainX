from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    database_url: str = "postgresql+psycopg://postgres:change_me@localhost:5432/complaint_portal"
    cors_origins: list[str] = ["http://localhost:5173"]
    audio_storage_dir: Path = Path("storage/audio")
    max_upload_size_mb: int = Field(default=25, gt=0)
    whisper_model: str = "base"
    whisper_device: str = "cpu"
    whisper_compute_type: str = "int8"
    gemini_api_key: str | None = None
    gemini_model: str | None = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
