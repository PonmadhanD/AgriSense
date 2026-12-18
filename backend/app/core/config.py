from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "AgriSense API"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://agrisense:replace-me@localhost:5432/agrisense"
    secret_key: str = "development-only-change-me-before-deployment"
    access_token_expire_minutes: int = 60
    frontend_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    ml_model_dir: Path = PROJECT_DIR
    blynk_token: str | None = None
    blynk_base_url: str = "https://blynk.cloud"
    blynk_timeout_seconds: float = 8.0
    default_farm_name: str = "Periyar Field Station"
    default_farm_location: str = "Thanjavur, Tamil Nadu"
    default_farm_area_ha: float = 2.4

    @field_validator("ml_model_dir", mode="before")
    @classmethod
    def resolve_model_dir(cls, value: str | Path) -> Path:
        path = Path(value).expanduser()
        return path.resolve() if path.is_absolute() else (BACKEND_DIR / path).resolve()

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
