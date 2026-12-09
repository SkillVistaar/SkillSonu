import uuid
from datetime import datetime
from typing import Optional
from fastapi import Depends, FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app import models, school_models
from app.database import Base, engine, get_db
from app.routers import schools as schools_router
from app.routers import users as users_router
from app.services.affiliation_rules import (
    evaluate_affiliation_eligibility,
    find_duplicate_institution,
    record_field_change,
)
from app.services.importer import import_csv_bytes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SkillVistaar Unified India Educational Institution & School Master Registry",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(schools_router.router)
app.include_router(users_router.router)


class UniversityCreate(BaseModel):
    name: str
    university_type: str
    government_establishment_status: bool = True
    state_name: Optional[str] = None
    district_name: Optional[str] = None
    official_website: Optional[str] = None
    ugc_recognition_info: Optional[str] = None
    affiliating_authority_status: bool = True
    official_source: Optional[str] = None


class InstitutionRequestCreate(BaseModel):
    requested_name: str
    category_name: Optional[str] = None
    management_type: Optional[str] = None
    affiliated_university_name: Optional[str] = None
    state_name: Optional[str] = None
    district_name: Optional[str] = None
    city_name: Optional[str] = None
    requester_email: Optional[str] = None
    aishe_code: Optional[str] = None


class AffiliationVerifyUpdate(BaseModel):
    affiliation_status: str
    affiliation_reference_number: Optional[str] = None
    affiliation_academic_session: Optional[str] = None
    official_affiliation_source: Optional[str] = None


class SyncScheduleUpdate(BaseModel):
    enabled: bool


@app.get("/api/health")
def health():
    return {"status": "online", "service": "unified-institution-registry"}


@app.get("/api/institutions")
def list_institutions(
    q: Optional[str] = Query(None),
    record_status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(models.Institution)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            (models.Institution.official_name.ilike(like))
            | (models.Institution.aishe_code.ilike(like))
        )
    if record_status:
        query = query.filter(models.Institution.record_status == record_status)

    total = query.count()
    items = (
        query.order_by(models.Institution.official_name.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@app.post("/api/institutions/requests", status_code=201)
def create_institution_request(payload: InstitutionRequestCreate, db: Session = Depends(get_db)):
    req = models.InstitutionNewRequest(
        requested_name=payload.requested_name,
        category_name=payload.category_name,
        management_type=payload.management_type,
        affiliated_university_name=payload.affiliated_university_name,
        state_name=payload.state_name,
        district_name=payload.district_name,
        city_name=payload.city_name,
        requester_email=payload.requester_email,
        aishe_code=payload.aishe_code,
        status="Registration Requested",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return {"id": req.id, "status": req.status}


@app.get("/api/admin/universities")
def list_universities(db: Session = Depends(get_db)):
    return db.query(models.University).order_by(models.University.name.asc()).all()


@app.post("/api/admin/universities", status_code=201)
def add_university(payload: UniversityCreate, db: Session = Depends(get_db)):
    uni = models.University(
        university_uid=f"GOV-UNIV-{uuid.uuid4().hex[:6].upper()}",
        name=payload.name,
        university_type=payload.university_type,
        government_establishment_status=payload.government_establishment_status,
        state_name=payload.state_name,
        district_name=payload.district_name,
        official_website=payload.official_website,
        ugc_recognition_info=payload.ugc_recognition_info,
        affiliating_authority_status=payload.affiliating_authority_status,
        official_source=payload.official_source,
        verification_date=datetime.utcnow(),
    )
    db.add(uni)
    db.commit()
    db.refresh(uni)
    return uni


@app.post("/api/admin/import")
async def import_institutions_csv(
    source_name: str = Query("Official CSV Import"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    raw = await file.read()
    return import_csv_bytes(db, raw, source_name=source_name)


@app.patch("/api/admin/affiliations/{affiliation_id}")
def update_affiliation_status(
    affiliation_id: int,
    payload: AffiliationVerifyUpdate,
    db: Session = Depends(get_db),
):
    aff = db.query(models.InstitutionAffiliation).filter(models.InstitutionAffiliation.id == affiliation_id).first()
    if not aff:
        raise HTTPException(status_code=404, detail="Affiliation record not found")

    record_field_change(
        db,
        aff.institution_id,
        "affiliation_status",
        aff.affiliation_status,
        payload.affiliation_status,
        changed_by="admin",
        source_reference=payload.official_affiliation_source,
    )
    aff.affiliation_status = payload.affiliation_status
    aff.affiliation_reference_number = payload.affiliation_reference_number or aff.affiliation_reference_number
    aff.affiliation_academic_session = payload.affiliation_academic_session or aff.affiliation_academic_session
    aff.official_affiliation_source = payload.official_affiliation_source or aff.official_affiliation_source
    aff.last_verification_date = datetime.utcnow()
    db.commit()
    return aff


@app.get("/api/admin/stats")
def registry_stats(db: Session = Depends(get_db)):
    return {
        "total_registered_colleges": db.query(models.Institution).count(),
        "total_affiliated_universities": db.query(models.University).count(),
        "pending_reviews": db.query(models.InstitutionPendingReview).filter(models.InstitutionPendingReview.review_status == "Pending Review").count(),
        "new_requests": db.query(models.InstitutionNewRequest).count(),
        "open_duplicates": db.query(models.InstitutionDuplicateCandidate).filter(models.InstitutionDuplicateCandidate.status == "Open").count(),
    }

