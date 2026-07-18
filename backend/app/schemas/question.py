"""Pydantic DTOs for questions.

Type-specific configuration is exposed as a structured ``options`` object on the
wire and persisted as JSON text in ``Question.options_json``. Keeping a single
optional-field options model (rather than a union per type) keeps the API simple
while still documenting every supported setting.
"""
from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import QuestionType


class QuestionOptions(BaseModel):
    """Type-specific settings. Only the fields relevant to a given question
    type are used; the rest stay null."""

    model_config = ConfigDict(extra="ignore")

    # multiple_choice / dropdown
    choices: list[str] | None = None
    # multiple_choice: allow selecting more than one choice
    allow_multiple: bool | None = None
    # number: inclusive bounds
    min: float | None = None
    max: float | None = None
    # rating: number of steps on the scale (e.g. 5 stars)
    steps: int | None = None


class QuestionCreate(BaseModel):
    type: QuestionType
    title: str = ""
    description: str | None = None
    required: bool = False
    options: QuestionOptions | None = None


class QuestionUpdate(BaseModel):
    """Partial update — every field is optional."""

    type: QuestionType | None = None
    title: str | None = None
    description: str | None = None
    required: bool | None = None
    options: QuestionOptions | None = None


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    type: QuestionType
    title: str
    description: str | None
    required: bool
    position: int
    options: QuestionOptions | None = None


class QuestionOrderUpdate(BaseModel):
    """Atomic reorder: the full list of question ids in their new order."""

    question_ids: list[str] = Field(..., min_length=1)
