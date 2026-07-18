"""Question endpoints: add (nested under a form), update, delete, reorder."""
from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.form import FormDetail
from app.schemas.question import (
    QuestionCreate,
    QuestionOrderUpdate,
    QuestionOut,
    QuestionUpdate,
)
from app.serializers import form_to_detail, question_to_out
from app.services import questions as questions_service

router = APIRouter(tags=["questions"])


@router.post(
    "/forms/{form_id}/questions",
    response_model=QuestionOut,
    status_code=status.HTTP_201_CREATED,
)
def add_question(
    form_id: str, payload: QuestionCreate, db: Session = Depends(get_db)
) -> QuestionOut:
    question = questions_service.add_question(db, form_id, payload)
    return question_to_out(question)


@router.put("/forms/{form_id}/questions/order", response_model=FormDetail)
def reorder_questions(
    form_id: str, payload: QuestionOrderUpdate, db: Session = Depends(get_db)
) -> FormDetail:
    form = questions_service.reorder_questions(db, form_id, payload.question_ids)
    return form_to_detail(form)


@router.patch("/questions/{question_id}", response_model=QuestionOut)
def update_question(
    question_id: str, payload: QuestionUpdate, db: Session = Depends(get_db)
) -> QuestionOut:
    question = questions_service.update_question(db, question_id, payload)
    return question_to_out(question)


@router.delete("/questions/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(question_id: str, db: Session = Depends(get_db)) -> None:
    questions_service.delete_question(db, question_id)
