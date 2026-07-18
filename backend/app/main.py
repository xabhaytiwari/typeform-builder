"""FastAPI application factory.

Wires together configuration, CORS, database table creation, and the API
routers. Routers are mounted under the ``/api/v1`` prefix as they are added.
"""
from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import models  # noqa: F401  (import registers models on Base.metadata)
from app.config import settings
from app.database import Base, engine
from app.errors import ServiceError, ValidationError
from app.routers import forms, public, questions, responses

API_PREFIX = "/api/v1"


def create_app() -> FastAPI:
    # For this assignment we create tables directly from the models on startup.
    # A real deployment would use Alembic migrations instead.
    Base.metadata.create_all(bind=engine)

    # On the hosted deployment, seed sample data on first boot so the demo is
    # immediately usable. Idempotent: does nothing if the database already has
    # forms. Imported lazily to avoid a circular import at module load.
    if settings.seed_on_startup:
        from app.seed import seed

        seed()

    app = FastAPI(title="Typeform Builder API", version="1.0.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(ServiceError)
    def _handle_service_error(_request: Request, exc: ServiceError) -> JSONResponse:
        body: dict[str, object] = {"detail": exc.message}
        if isinstance(exc, ValidationError) and exc.errors:
            body["errors"] = exc.errors
        return JSONResponse(status_code=exc.status_code, content=body)

    @app.get("/health", tags=["meta"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(forms.router, prefix=API_PREFIX)
    app.include_router(questions.router, prefix=API_PREFIX)
    app.include_router(public.router, prefix=API_PREFIX)
    app.include_router(responses.router, prefix=API_PREFIX)

    return app


app = create_app()
