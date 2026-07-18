"""Business logic for creator-side form management (CRUD + duplicate)."""
from __future__ import annotations

import json

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.config import settings
from app.errors import NotFoundError
from app.ids import new_id
from app.models.form import Form
from app.models.question import Question
from app.models.response import Response
from app.schemas.form import FormCreate, FormUpdate


def _get_form_or_404(db: Session, form_id: str) -> Form:
    form = db.get(Form, form_id)
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")
    return form


def get_form(db: Session, form_id: str) -> Form:
    """Load a single form with its ordered questions eagerly loaded."""
    form = db.scalar(
        select(Form).where(Form.id == form_id).options(selectinload(Form.questions))
    )
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")
    return form


def list_forms(db: Session) -> list[tuple[Form, int, int]]:
    """Return every form for the default creator with question and response
    counts, newest first. Returns ``(form, question_count, response_count)``."""
    q_count = (
        select(Question.form_id, func.count(Question.id).label("qc"))
        .group_by(Question.form_id)
        .subquery()
    )
    r_count = (
        select(Response.form_id, func.count(Response.id).label("rc"))
        .group_by(Response.form_id)
        .subquery()
    )
    rows = db.execute(
        select(
            Form,
            func.coalesce(q_count.c.qc, 0),
            func.coalesce(r_count.c.rc, 0),
        )
        .outerjoin(q_count, q_count.c.form_id == Form.id)
        .outerjoin(r_count, r_count.c.form_id == Form.id)
        .where(Form.creator_id == settings.default_creator_id)
        .order_by(Form.updated_at.desc())
    ).all()
    return [(form, qc, rc) for form, qc, rc in rows]


def create_form(db: Session, payload: FormCreate) -> Form:
    form = Form(
        creator_id=settings.default_creator_id,
        title=payload.title,
        description=payload.description,
    )
    db.add(form)
    db.commit()
    db.refresh(form)
    return form


def update_form(db: Session, form_id: str, payload: FormUpdate) -> Form:
    form = _get_form_or_404(db, form_id)
    if payload.title is not None:
        form.title = payload.title
    if payload.description is not None:
        form.description = payload.description
    if payload.settings is not None:
        form.settings_json = json.dumps(payload.settings.model_dump())
    db.commit()
    return get_form(db, form_id)


def delete_form(db: Session, form_id: str) -> None:
    form = _get_form_or_404(db, form_id)
    db.delete(form)
    db.commit()


def duplicate_form(db: Session, form_id: str) -> Form:
    """Deep-copy a form and its questions. The copy is always an unpublished
    draft with no public link and no responses."""
    source = get_form(db, form_id)
    copy = Form(
        creator_id=settings.default_creator_id,
        title=f"{source.title} (copy)",
        description=source.description,
        settings_json=source.settings_json,
    )
    for q in source.questions:
        copy.questions.append(
            Question(
                id=new_id(),
                type=q.type,
                title=q.title,
                description=q.description,
                required=q.required,
                position=q.position,
                options_json=q.options_json,
            )
        )
    db.add(copy)
    db.commit()
    return get_form(db, copy.id)
