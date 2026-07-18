"""Pydantic DTOs for submitting and reading responses."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class AnswerIn(BaseModel):
    question_id: str
    # Raw value as sent by the fill UI. Interpreted per question type by the
    # validation service (str, number, bool, or list of choices).
    value: Any = None


class ResponseCreate(BaseModel):
    answers: list[AnswerIn] = Field(default_factory=list)


class AnswerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    question_id: str
    # Normalized value: a string, or a list of strings for multi-select answers.
    value: Any = None


class ResponseOut(BaseModel):
    """A single response with its answers (used in the detail view)."""

    id: str
    submitted_at: datetime
    answers: list[AnswerOut]


class ResponseListItem(BaseModel):
    """Row in the responses table."""

    id: str
    submitted_at: datetime
    answer_count: int


class ResponseList(BaseModel):
    total: int
    items: list[ResponseListItem]
