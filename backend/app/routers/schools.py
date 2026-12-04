from typing import Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app import school_models
from app.database import get_db
from app.services.school_rules import import_school_csv_bytes

router = APIRouter(tags=["Unified School Registry"])


class SchoolRequestCreate(BaseModel):
    requested_name: str
    udise_code: Optional[str] = None
    education_board: Optional[str] = None
    recognition_authority: Optional[str] = None
    state_name: Optional[str] = None
    district_name: Optional[str] = None
    requester_email: Optional[str] = None


@router.get("/api/schools")
def list_schools(
    q: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(school_models.School)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            (school_models.School.official_name.ilike(like))
            | (school_models.School.udise_code.ilike(like))
        )
    total = query.count()
    items = (
        query.order_by(school_models.School.official_name.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.post("/api/schools/requests", status_code=201)
def create_school_request(payload: SchoolRequestCreate, db: Session = Depends(get_db)):
    req = school_models.SchoolNewRequest(
        requested_name=payload.requested_name,
        udise_code=payload.udise_code,
        education_board=payload.education_board,
        recognition_authority=payload.recognition_authority,
        state_name=payload.state_name,
        district_name=payload.district_name,
        requester_email=payload.requester_email,
        status="Registration Requested",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return {"id": req.id, "status": req.status}


@router.post("/api/admin/schools/import")
async def import_schools_csv(
    source_name: str = Query("UDISE+ Official Import"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    raw = await file.read()
    return import_school_csv_bytes(db, raw, source_name=source_name)


@router.get("/api/admin/schools/stats")
def school_registry_stats(db: Session = Depends(get_db)):
    return {
        "total_schools": db.query(school_models.School).count(),
        "pending_reviews": db.query(school_models.SchoolPendingReview).filter(
            school_models.SchoolPendingReview.review_status == "Pending Review"
        ).count(),
        "new_requests": db.query(school_models.SchoolNewRequest).count(),
        "open_duplicates": db.query(school_models.SchoolDuplicateCandidate).filter(
            school_models.SchoolDuplicateCandidate.status == "Open"
        ).count(),
    }

