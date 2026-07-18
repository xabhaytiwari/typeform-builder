"""Business logic for managing questions within a form."""
from __future__ import annotations

import json

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import NotFoundError, ValidationError
from app.models.form import Form
from app.models.question import Question
from app.schemas.question import QuestionCreate, QuestionOptions, QuestionUpdate


def _get_form_or_404(db: Session, form_id: str) -> Form:
    form = db.get(Form, form_id)
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")
    return form


def _get_question_or_404(db: Session, question_id: str) -> Question:
    question = db.get(Question, question_id)
    if question is None:
        raise NotFoundError(f"Question '{question_id}' not found")
    return question


def _dump_options(options: QuestionOptions | None) -> str | None:
    if options is None:
        return None
    # exclude_none keeps the stored JSON tidy (only the fields that were set).
    return json.dumps(options.model_dump(exclude_none=True))


def add_question(db: Session, form_id: str, payload: QuestionCreate) -> Question:
    _get_form_or_404(db, form_id)
    next_position = db.scalar(
        select(func.coalesce(func.max(Question.position), -1) + 1).where(
            Question.form_id == form_id
        )
    )
    question = Question(
        form_id=form_id,
        type=payload.type,
        title=payload.title,
        description=payload.description,
        required=payload.required,
        position=next_position,
        options_json=_dump_options(payload.options),
    )
    db.add(question)
    db.commit()
    db.refresh(question)
    return question


def update_question(
    db: Session, question_id: str, payload: QuestionUpdate
) -> Question:
    question = _get_question_or_404(db, question_id)
    if payload.type is not None:
        question.type = payload.type
    if payload.title is not None:
        question.title = payload.title
    if payload.description is not None:
        question.description = payload.description
    if payload.required is not None:
        question.required = payload.required
    if payload.options is not None:
        question.options_json = _dump_options(payload.options)
    db.commit()
    db.refresh(question)
    return question


def delete_question(db: Session, question_id: str) -> None:
    question = _get_question_or_404(db, question_id)
    form_id = question.form_id
    db.delete(question)
    db.flush()
    _renumber(db, form_id)
    db.commit()


def reorder_questions(db: Session, form_id: str, ordered_ids: list[str]) -> Form:
    """Apply a new ordering. The provided list must be exactly the form's
    current question ids (a permutation) — anything else is rejected so the
    client and server never disagree about which questions exist."""
    _get_form_or_404(db, form_id)
    questions = db.scalars(
        select(Question).where(Question.form_id == form_id)
    ).all()
    current_ids = {q.id for q in questions}
    if set(ordered_ids) != current_ids or len(ordered_ids) != len(current_ids):
        raise ValidationError(
            "Reorder list must be a permutation of the form's question ids"
        )
    position_by_id = {qid: index for index, qid in enumerate(ordered_ids)}
    for question in questions:
        question.position = position_by_id[question.id]
    db.commit()
    return _get_form_or_404(db, form_id)


def _renumber(db: Session, form_id: str) -> None:
    """Compact positions to 0..n-1 after a deletion, preserving order."""
    questions = db.scalars(
        select(Question).where(Question.form_id == form_id).order_by(Question.position)
    ).all()
    for index, question in enumerate(questions):
        question.position = index
