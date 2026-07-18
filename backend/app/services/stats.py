"""Per-question summary statistics for a form's responses.

All answers for the form are loaded once and aggregated in Python by question
type. At assignment scale this is simple and fast; the join keeps it to a single
query for the answers plus the form load.
"""
from __future__ import annotations

import json

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import NotFoundError
from app.models.enums import CHOICE_TYPES, QuestionType
from app.models.form import Form
from app.models.question import Question
from app.models.response import Answer, Response
from app.schemas.question import QuestionOptions
from app.schemas.stats import ChoiceCount, FormStats, QuestionStats

_RECENT_TEXT_LIMIT = 5


def compute_form_stats(db: Session, form_id: str) -> FormStats:
    form = db.get(Form, form_id)
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")

    questions = list(form.questions)
    response_count = db.scalar(
        select(func.count(Response.id)).where(Response.form_id == form_id)
    )

    # All answers for this form, newest first (so recent_texts is meaningful).
    answers = db.execute(
        select(Answer.question_id, Answer.value)
        .join(Response, Answer.response_id == Response.id)
        .where(Response.form_id == form_id)
        .order_by(Response.submitted_at.desc())
    ).all()

    values_by_question: dict[str, list] = {}
    for question_id, raw in answers:
        values_by_question.setdefault(question_id, []).append(
            json.loads(raw) if raw is not None else None
        )

    stats = [
        _stats_for_question(q, values_by_question.get(q.id, []))
        for q in questions
    ]
    return FormStats(
        form_id=form_id,
        response_count=response_count or 0,
        questions=stats,
    )


def _stats_for_question(question: Question, values: list) -> QuestionStats:
    present = [v for v in values if v is not None and v != "" and v != []]
    base = QuestionStats(
        question_id=question.id,
        type=question.type,
        title=question.title,
        answered_count=len(present),
    )

    if question.type in CHOICE_TYPES:
        base.choices = _choice_counts(question, present, multi=True)
    elif question.type == QuestionType.YES_NO:
        base.choices = _yes_no_counts(present)
    elif question.type == QuestionType.RATING:
        _fill_numeric(base, present)
    elif question.type == QuestionType.NUMBER:
        _fill_numeric(base, present)
    else:  # short_text, long_text, email
        base.recent_texts = [str(v) for v in present[:_RECENT_TEXT_LIMIT]]

    return base


def _options(question: Question) -> QuestionOptions:
    if not question.options_json:
        return QuestionOptions()
    return QuestionOptions.model_validate(json.loads(question.options_json))


def _choice_counts(question: Question, values: list, multi: bool) -> list[ChoiceCount]:
    choices = _options(question).choices or []
    tally = {c: 0 for c in choices}
    for value in values:
        selected = value if isinstance(value, list) else [value]
        for choice in selected:
            if choice in tally:
                tally[choice] += 1
            else:
                tally[str(choice)] = tally.get(str(choice), 0) + 1
    return [ChoiceCount(label=label, count=count) for label, count in tally.items()]


def _yes_no_counts(values: list) -> list[ChoiceCount]:
    tally = {"yes": 0, "no": 0}
    for value in values:
        key = str(value).lower()
        if key in tally:
            tally[key] += 1
    return [
        ChoiceCount(label="Yes", count=tally["yes"]),
        ChoiceCount(label="No", count=tally["no"]),
    ]


def _fill_numeric(base: QuestionStats, values: list) -> None:
    numbers = [float(v) for v in values if isinstance(v, (int, float))]
    if not numbers:
        return
    base.average = round(sum(numbers) / len(numbers), 2)
    base.minimum = min(numbers)
    base.maximum = max(numbers)
