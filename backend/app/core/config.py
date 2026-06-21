from pathlib import Path
from typing import TYPE_CHECKING

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


if TYPE_CHECKING:
    CorsOriginsType = list[str]
else:
    CorsOriginsType = str | list[str]


class Settings(BaseSettings):
    app_name: str = "Smart Traffic Management System"
    app_version: str = "0.1.0"
    api_prefix: str = "/api"
    cors_origins: CorsOriginsType = ["http://localhost:5173", "http://127.0.0.1:5173"]
    model_path: Path = BASE_DIR / "app" / "trained_model" / "random_forest_model.pkl"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: str | list[str]) -> list[str]:
        if isinstance(v, str):
            if not v:
                return []
            import json
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",")]
        return v

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()


