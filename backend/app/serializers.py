"""Helpers that convert ORM models into Pydantic DTOs.

The only real work here is (de)serializing the JSON text columns
(``options_json``, ``settings_json``) into their structured DTO forms.
"""
from __future__ import annotations

import json

from app.models.form import Form
from app.models.question import Question
from app.schemas.form import FormDetail, FormSettings, FormSummary
from app.schemas.question import QuestionOptions, QuestionOut


def parse_options(question: Question) -> QuestionOptions | None:
    if not question.options_json:
        return None
    return QuestionOptions.model_validate(json.loads(question.options_json))


def parse_settings(form: Form) -> FormSettings:
    data = json.loads(form.settings_json) if form.settings_json else {}
    return FormSettings.model_validate(data)


def question_to_out(question: Question) -> QuestionOut:
    return QuestionOut(
        id=question.id,
        type=question.type,
        title=question.title,
        description=question.description,
        required=question.required,
        position=question.position,
        options=parse_options(question),
    )


def form_to_detail(form: Form) -> FormDetail:
    return FormDetail(
        id=form.id,
        title=form.title,
        description=form.description,
        status=form.status,
        public_id=form.public_id,
        settings=parse_settings(form),
        questions=[question_to_out(q) for q in form.questions],
        created_at=form.created_at,
        updated_at=form.updated_at,
    )


def form_to_summary(form: Form, question_count: int, response_count: int) -> FormSummary:
    return FormSummary(
        id=form.id,
        title=form.title,
        description=form.description,
        status=form.status,
        public_id=form.public_id,
        question_count=question_count,
        response_count=response_count,
        created_at=form.created_at,
        updated_at=form.updated_at,
    )
