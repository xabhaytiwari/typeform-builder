"""Database engine, session factory, and the declarative base.

A single SQLAlchemy engine is created from ``settings.database_url``. The
``get_db`` dependency yields a request-scoped session that is always closed,
and ``Base`` is the shared declarative base every model inherits from.
"""
from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

# check_same_thread=False is required for SQLite when the connection is shared
# across FastAPI's threadpool. It is ignored by other database backends.
_connect_args = (
    {"check_same_thread": False}
    if settings.database_url.startswith("sqlite")
    else {}
)

engine = create_engine(settings.database_url, connect_args=_connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Declarative base shared by every ORM model."""


@event.listens_for(Engine, "connect")
def _enable_sqlite_fk(dbapi_connection, _connection_record) -> None:
    """SQLite disables foreign-key enforcement by default; turn it on so that
    ``ON DELETE CASCADE`` and FK constraints actually apply."""
    # Only meaningful for SQLite; guarded by a duck-typed cursor call.
    try:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
    except Exception:  # pragma: no cover - non-sqlite drivers
        pass


def get_db() -> Iterator[Session]:
    """FastAPI dependency that yields a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
