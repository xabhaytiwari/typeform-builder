"""Application configuration, loaded from environment variables.

All settings have sensible development defaults so the app runs with zero
configuration locally. In production, override them via environment variables
(e.g. ``DATABASE_URL`` pointing at a persistent disk, ``CORS_ORIGINS`` set to
the deployed frontend origin).
"""
from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # SQLAlchemy database URL. Defaults to a local SQLite file in backend/.
    database_url: str = "sqlite:///./app.db"

    # Comma-separated list of allowed CORS origins for the browser frontend.
    cors_origins: str = "http://localhost:3000"

    # The single mocked creator. Real auth is out of scope for this assignment
    # (the spec allows assuming a default logged-in creator), but every form is
    # still stamped with this id so real multi-user auth could be layered on
    # later without a schema change.
    default_creator_id: str = "creator_default"

    # When true, seed sample forms/responses on startup if the database is empty.
    # Enabled on the hosted deployment so the demo is immediately usable.
    seed_on_startup: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
