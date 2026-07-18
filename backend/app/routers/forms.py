"""Creator-side form endpoints: list, create, read, update, delete, duplicate."""
from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.form import FormCreate, FormDetail, FormSummary, FormUpdate
from app.serializers import form_to_detail, form_to_summary
from app.services import forms as forms_service

router = APIRouter(prefix="/forms", tags=["forms"])


@router.get("", response_model=list[FormSummary])
def list_forms(db: Session = Depends(get_db)) -> list[FormSummary]:
    return [
        form_to_summary(form, qc, rc)
        for form, qc, rc in forms_service.list_forms(db)
    ]


@router.post("", response_model=FormDetail, status_code=status.HTTP_201_CREATED)
def create_form(payload: FormCreate, db: Session = Depends(get_db)) -> FormDetail:
    form = forms_service.create_form(db, payload)
    return form_to_detail(form)


@router.get("/{form_id}", response_model=FormDetail)
def get_form(form_id: str, db: Session = Depends(get_db)) -> FormDetail:
    return form_to_detail(forms_service.get_form(db, form_id))


@router.patch("/{form_id}", response_model=FormDetail)
def update_form(
    form_id: str, payload: FormUpdate, db: Session = Depends(get_db)
) -> FormDetail:
    return form_to_detail(forms_service.update_form(db, form_id, payload))


@router.delete("/{form_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_form(form_id: str, db: Session = Depends(get_db)) -> None:
    forms_service.delete_form(db, form_id)


@router.post(
    "/{form_id}/duplicate",
    response_model=FormDetail,
    status_code=status.HTTP_201_CREATED,
)
def duplicate_form(form_id: str, db: Session = Depends(get_db)) -> FormDetail:
    return form_to_detail(forms_service.duplicate_form(db, form_id))


@router.post("/{form_id}/publish", response_model=FormDetail)
def publish_form(form_id: str, db: Session = Depends(get_db)) -> FormDetail:
    return form_to_detail(forms_service.publish_form(db, form_id))


@router.post("/{form_id}/unpublish", response_model=FormDetail)
def unpublish_form(form_id: str, db: Session = Depends(get_db)) -> FormDetail:
    return form_to_detail(forms_service.unpublish_form(db, form_id))
