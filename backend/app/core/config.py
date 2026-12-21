"""Environment-backed application settings."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Rakt Milan API"
    app_version: str = "0.1.0"
    environment: str = "development"
    database_url: str | None = None
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://kartikduggal.github.io"
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache

def get_settings() -> Settings:
    """Load settings once; tests can clear this cache to override environment values."""
    return Settings()
