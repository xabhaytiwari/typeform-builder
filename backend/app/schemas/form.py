"""Pydantic DTOs for forms.

``FormSummary`` is the lightweight shape returned in the dashboard list (with
aggregate counts); ``FormDetail`` is the full form including its ordered
questions, used by the builder and the public fill endpoint.
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import FormStatus
from app.schemas.question import QuestionOut


class FormSettings(BaseModel):
    """Presentation-only settings. Stored as JSON so it can grow without a
    schema migration."""

    model_config = ConfigDict(extra="ignore")

    theme: str = "default"
    thank_you_message: str = "Thank you! Your response has been recorded."


class FormCreate(BaseModel):
    title: str = "Untitled form"
    description: str | None = None


class FormUpdate(BaseModel):
    """Partial update of form-level fields."""

    title: str | None = None
    description: str | None = None
    settings: FormSettings | None = None


class FormSummary(BaseModel):
    """Dashboard list item."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str | None
    status: FormStatus
    public_id: str | None
    question_count: int
    response_count: int
    created_at: datetime
    updated_at: datetime


class FormDetail(BaseModel):
    """Full form with ordered questions and settings."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str | None
    status: FormStatus
    public_id: str | None
    settings: FormSettings
    questions: list[QuestionOut]
    created_at: datetime
    updated_at: datetime
