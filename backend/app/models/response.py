"""Response models: a submitted ``Response`` and its per-question ``Answer`` rows.

Answers are stored in their own normalized table (one row per answered
question) rather than as a single JSON blob on the response. This makes
per-question summary statistics a straightforward ``GROUP BY`` and keeps each
answer linked to the question it belongs to.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.ids import new_id

if TYPE_CHECKING:
    from app.models.form import Form


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Response(Base):
    __tablename__ = "responses"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_id)
    form_id: Mapped[str] = mapped_column(
        ForeignKey("forms.id", ondelete="CASCADE"), index=True, nullable=False
    )
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=_utcnow, index=True)

    form: Mapped["Form"] = relationship(back_populates="responses")
    answers: Mapped[list["Answer"]] = relationship(
        back_populates="response",
        cascade="all, delete-orphan",
    )


class Answer(Base):
    __tablename__ = "answers"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_id)
    response_id: Mapped[str] = mapped_column(
        ForeignKey("responses.id", ondelete="CASCADE"), index=True, nullable=False
    )
    # No FK cascade from questions: answers must survive even if the question is
    # later edited. The question_id links back for stats and detail views.
    question_id: Mapped[str] = mapped_column(String, index=True, nullable=False)

    # Every answer is stored as text; the service layer interprets it according
    # to the question type (e.g. parses numbers, splits multi-select JSON).
    value: Mapped[str | None] = mapped_column(Text, nullable=True)

    response: Mapped["Response"] = relationship(back_populates="answers")
