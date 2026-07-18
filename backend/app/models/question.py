"""The ``Question`` model: an ordered item within a form.

A single polymorphic table holds every question type. Type-specific
configuration (choices, number bounds, rating scale) lives in ``options_json``
rather than in separate per-type tables — with eight lightweight types, one
table keeps ordering, reordering, and querying simple.
"""
from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.ids import new_id
from app.models.enums import QuestionType

if TYPE_CHECKING:
    from app.models.form import Form


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_id)
    form_id: Mapped[str] = mapped_column(
        ForeignKey("forms.id", ondelete="CASCADE"), index=True, nullable=False
    )

    type: Mapped[QuestionType] = mapped_column(
        Enum(QuestionType, native_enum=False, length=30), nullable=False
    )
    title: Mapped[str] = mapped_column(Text, nullable=False, default="")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    required: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    # Zero-based ordering within the form; drives the builder list and fill order.
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    # Type-specific settings as JSON text, e.g.
    #   choice types:  {"choices": ["A", "B", "C"]}
    #   number:        {"min": 0, "max": 100}
    #   rating:        {"max": 5}
    options_json: Mapped[str | None] = mapped_column(Text, nullable=True)

    form: Mapped["Form"] = relationship(back_populates="questions")
