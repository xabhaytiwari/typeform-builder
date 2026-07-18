"""Creator-side results endpoints: list responses, view one, summary stats."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response as FastAPIResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.response import ResponseList, ResponseOut
from app.schemas.stats import FormStats
from app.serializers import response_to_list_item, response_to_out
from app.services import responses as responses_service
from app.services import stats as stats_service

router = APIRouter(prefix="/forms/{form_id}", tags=["results"])


@router.get("/responses", response_model=ResponseList)
def list_responses(
    form_id: str,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> ResponseList:
    total, rows = responses_service.list_responses(db, form_id, limit, offset)
    return ResponseList(
        total=total,
        items=[response_to_list_item(resp, ac) for resp, ac in rows],
    )


@router.get("/responses/{response_id}", response_model=ResponseOut)
def get_response(
    form_id: str, response_id: str, db: Session = Depends(get_db)
) -> ResponseOut:
    response = responses_service.get_response(db, form_id, response_id)
    return response_to_out(response)


@router.get("/stats", response_model=FormStats)
def get_stats(form_id: str, db: Session = Depends(get_db)) -> FormStats:
    return stats_service.compute_form_stats(db, form_id)


@router.get("/responses.csv")
def export_responses_csv(
    form_id: str, db: Session = Depends(get_db)
) -> FastAPIResponse:
    csv_text = responses_service.export_responses_csv(db, form_id)
    return FastAPIResponse(
        content=csv_text,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="responses-{form_id}.csv"'
        },
    )
