"""Business logic for submitting and reading form responses."""
from __future__ import annotations

import csv
import io
import json

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.errors import NotFoundError
from app.models.form import Form
from app.models.response import Answer, Response
from app.schemas.response import ResponseCreate
from app.services import public as public_service
from app.services.validation import validate_answers


def submit_response(db: Session, public_id: str, payload: ResponseCreate) -> Response:
    """Validate and persist a respondent's submission for a published form.

    Validation and persistence happen in one transaction: if any answer is
    invalid, nothing is written and a 422 with per-question errors is raised.
    """
    form = public_service.get_published_form(db, public_id)

    raw_answers = {a.question_id: a.value for a in payload.answers}
    normalized = validate_answers(list(form.questions), raw_answers)

    response = Response(form_id=form.id)
    for question_id, value in normalized.items():
        response.answers.append(
            Answer(question_id=question_id, value=json.dumps(value))
        )
    db.add(response)
    db.commit()
    db.refresh(response)
    return response


def _get_form_or_404(db: Session, form_id: str) -> Form:
    form = db.get(Form, form_id)
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")
    return form


def list_responses(
    db: Session, form_id: str, limit: int, offset: int
) -> tuple[int, list[tuple[Response, int]]]:
    """Return ``(total, [(response, answer_count), ...])`` newest first."""
    _get_form_or_404(db, form_id)
    total = db.scalar(
        select(func.count(Response.id)).where(Response.form_id == form_id)
    )
    counts = (
        select(Answer.response_id, func.count(Answer.id).label("ac"))
        .group_by(Answer.response_id)
        .subquery()
    )
    rows = db.execute(
        select(Response, func.coalesce(counts.c.ac, 0))
        .outerjoin(counts, counts.c.response_id == Response.id)
        .where(Response.form_id == form_id)
        .order_by(Response.submitted_at.desc())
        .limit(limit)
        .offset(offset)
    ).all()
    return total or 0, [(resp, ac) for resp, ac in rows]


def get_response(db: Session, form_id: str, response_id: str) -> Response:
    _get_form_or_404(db, form_id)
    response = db.scalar(
        select(Response)
        .where(Response.id == response_id, Response.form_id == form_id)
        .options(selectinload(Response.answers))
    )
    if response is None:
        raise NotFoundError(f"Response '{response_id}' not found")
    return response


def parse_answer_value(stored: str | None):
    """Decode a stored answer value back into its native form."""
    if stored is None:
        return None
    return json.loads(stored)


def _format_value(value) -> str:
    if value is None:
        return ""
    if isinstance(value, list):
        return "; ".join(str(v) for v in value)
    return str(value)


def export_responses_csv(db: Session, form_id: str) -> str:
    """Build a CSV of every response: one column per question, one row per
    submission (newest first). Returns the CSV as a string."""
    form = db.scalar(
        select(Form).where(Form.id == form_id).options(selectinload(Form.questions))
    )
    if form is None:
        raise NotFoundError(f"Form '{form_id}' not found")

    questions = list(form.questions)
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Submitted at", *[q.title or "Untitled question" for q in questions]])

    responses = db.scalars(
        select(Response)
        .where(Response.form_id == form_id)
        .order_by(Response.submitted_at.desc())
        .options(selectinload(Response.answers))
    ).all()

    for response in responses:
        by_question = {a.question_id: parse_answer_value(a.value) for a in response.answers}
        row = [response.submitted_at.isoformat()]
        row.extend(_format_value(by_question.get(q.id)) for q in questions)
        writer.writerow(row)

    return buffer.getvalue()
