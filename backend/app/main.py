"""FastAPI application factory.

Wires together configuration, CORS, database table creation, and the API
routers. Routers are mounted under the ``/api/v1`` prefix as they are added.
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (import registers models on Base.metadata)
from app.config import settings
from app.database import Base, engine


def create_app() -> FastAPI:
    # For this assignment we create tables directly from the models on startup.
    # A real deployment would use Alembic migrations instead.
    Base.metadata.create_all(bind=engine)

    app = FastAPI(title="Typeform Builder API", version="1.0.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health", tags=["meta"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
