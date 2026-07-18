"""The ``Form`` model: the top-level object a creator builds and publishes."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.ids import new_id
from app.models.enums import FormStatus

if TYPE_CHECKING:
    from app.models.question import Question
    from app.models.response import Response


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Form(Base):
    __tablename__ = "forms"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_id)
    creator_id: Mapped[str] = mapped_column(String, index=True)

    title: Mapped[str] = mapped_column(String, nullable=False, default="Untitled form")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    status: Mapped[FormStatus] = mapped_column(
        Enum(FormStatus, native_enum=False, length=20),
        nullable=False,
        default=FormStatus.DRAFT,
        index=True,
    )

    # Short public slug used in the shareable link. Assigned on first publish and
    # kept stable afterwards; unique so lookups by slug are unambiguous.
    public_id: Mapped[str | None] = mapped_column(String, unique=True, index=True, nullable=True)

    # Free-form settings blob (theme, thank-you message, ...). Kept as JSON text
    # so presentation-only settings can evolve without a schema migration.
    settings_json: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=_utcnow, onupdate=_utcnow)

    questions: Mapped[list["Question"]] = relationship(
        back_populates="form",
        cascade="all, delete-orphan",
        order_by="Question.position",
    )
    responses: Mapped[list["Response"]] = relationship(
        back_populates="form",
        cascade="all, delete-orphan",
    )
