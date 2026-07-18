"""DTOs for per-question summary statistics."""
from __future__ import annotations

from pydantic import BaseModel

from app.models.enums import QuestionType


class ChoiceCount(BaseModel):
    label: str
    count: int


class QuestionStats(BaseModel):
    question_id: str
    type: QuestionType
    title: str
    answered_count: int

    # Choice / yes-no questions: counts per option (ordered by the question's
    # defined choices).
    choices: list[ChoiceCount] | None = None
    # Rating / number questions: aggregate figures.
    average: float | None = None
    minimum: float | None = None
    maximum: float | None = None
    # Text / email questions: a few recent answers for a quick glance.
    recent_texts: list[str] | None = None


class FormStats(BaseModel):
    form_id: str
    response_count: int
    questions: list[QuestionStats]
