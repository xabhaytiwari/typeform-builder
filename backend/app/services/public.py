"""Business logic for the public (respondent) side of the app."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.errors import NotFoundError
from app.models.enums import FormStatus
from app.models.form import Form


def get_published_form(db: Session, public_id: str) -> Form:
    """Load a form by its public slug, but only if it is currently published.

    Draft or unpublished forms are treated as not found so respondents can never
    reach an unpublished form, even with a previously-shared link."""
    form = db.scalar(
        select(Form)
        .where(Form.public_id == public_id, Form.status == FormStatus.PUBLISHED)
        .options(selectinload(Form.questions))
    )
    if form is None:
        raise NotFoundError("Form not found or not published")
    return form
