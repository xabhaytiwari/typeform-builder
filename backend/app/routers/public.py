"""Public respondent endpoints — no authentication required.

Forms are addressed by their short ``public_id`` slug and are only reachable
while published.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.form import FormDetail
from app.schemas.response import ResponseCreate
from app.serializers import form_to_detail
from app.services import public as public_service
from app.services import responses as responses_service

router = APIRouter(prefix="/public/forms", tags=["public"])


@router.get("/{public_id}", response_model=FormDetail)
def get_public_form(public_id: str, db: Session = Depends(get_db)) -> FormDetail:
    """Return the published form definition for the fill experience."""
    form = public_service.get_published_form(db, public_id)
    return form_to_detail(form)


@router.post(
    "/{public_id}/responses",
    status_code=status.HTTP_201_CREATED,
)
def submit_response(
    public_id: str, payload: ResponseCreate, db: Session = Depends(get_db)
) -> dict[str, str]:
    """Validate and store a respondent's submission. Returns the new response id."""
    response = responses_service.submit_response(db, public_id, payload)
    return {"id": response.id}
