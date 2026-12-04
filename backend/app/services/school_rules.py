"""
Recognition Eligibility, Coaching Exclusion, UDISE+ Duplicate Detection,
and CSV Import Engine for the Unified India School Master Database.
"""
import csv
import io
import re
import uuid
from datetime import datetime
from typing import Any, Dict, Optional, Tuple
from sqlalchemy.orm import Session
from app import school_models

EXCLUDED_KEYWORDS = ("coaching", "tuition", "test prep", "tutorials", "study circle")


def normalize_school_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (name or "").lower()).strip()


def evaluate_school_recognition(
    official_name: str,
    recognition_authority: Optional[str],
    udise_code: Optional[str],
) -> Tuple[bool, str]:
    lowered = (official_name or "").lower()
    if any(kw in lowered for kw in EXCLUDED_KEYWORDS):
        return False, "Excluded: coaching / tuition / ordinary training center."
    if not (recognition_authority and recognition_authority.strip()) and not (udise_code and udise_code.strip()):
        return False, "Missing government recognition authority or UDISE+ code (routed to Pending Review)."
    return True, "Eligible recognised school."


def find_duplicate_school(
    db: Session,
    official_name: str,
    udise_code: Optional[str] = None,
) -> Optional[Tuple[school_models.School, str]]:
    if udise_code and udise_code.strip():
        by_udise = (
            db.query(school_models.School)
            .filter(school_models.School.udise_code == udise_code.strip())
            .first()
        )
        if by_udise:
            return by_udise, f"Exact UDISE+ code match ({udise_code.strip()})"

    norm = normalize_school_name(official_name)
    if not norm:
        return None
    for sch in db.query(school_models.School).all():
        if normalize_school_name(sch.official_name) == norm:
            return sch, "Normalized school name match"
    return None


def import_school_csv_bytes(
    db: Session,
    raw_bytes: bytes,
    source_name: str = "UDISE+ CSV Upload",
) -> Dict[str, Any]:
    text = raw_bytes.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    inserted = 0
    updated = 0
    pending_review = 0

    for row in reader:
        official_name = (row.get("official_name") or row.get("School Name") or "").strip()
        if not official_name:
            continue

        udise_code = (row.get("udise_code") or row.get("UDISE+ Code") or "").strip() or None
        recognition_authority = (
            row.get("recognition_authority") or row.get("Recognition Authority") or ""
        ).strip() or None
        board_name = (row.get("education_board") or row.get("Board") or "").strip() or None

        eligible, reason = evaluate_school_recognition(official_name, recognition_authority, udise_code)
        if not eligible:
            db.add(
                school_models.SchoolPendingReview(
                    proposed_name=official_name,
                    udise_code=udise_code,
                    recognition_authority=recognition_authority,
                    reason=reason,
                    official_source=source_name,
                )
            )
            pending_review += 1
            continue

        dup = find_duplicate_school(db, official_name, udise_code)
        if dup:
            existing, _ = dup
            db.add(
                school_models.SchoolStatusHistory(
                    school_id=existing.id,
                    field_name="data_source",
                    old_value=existing.data_source,
                    new_value=source_name,
                    changed_by="importer",
                )
            )
            existing.data_source = source_name
            existing.updated_at = datetime.utcnow()
            updated += 1
            continue

        sch = school_models.School(
            school_uid=f"SV-SCH-{uuid.uuid4().hex[:8].upper()}",
            official_name=official_name,
            udise_code=udise_code,
            operational_status="Active",
            record_status="Listed",
            data_source=source_name,
        )
        db.add(sch)
        db.flush()

        db.add(
            school_models.SchoolRecognition(
                school_id=sch.id,
                recognition_authority=recognition_authority,
                recognition_status="Pending Verification",
            )
        )
        if board_name:
            db.add(
                school_models.SchoolBoardAffiliation(
                    school_id=sch.id,
                    board_name=board_name,
                    affiliation_status="Pending Verification",
                )
            )
        inserted += 1

    db.add(
        school_models.SchoolSyncHistory(
            source_code=source_name[:50],
            frequency="CSV Import",
            records_checked=inserted + updated + pending_review,
            new_detected=inserted,
            updated_count=updated,
            pending_review_count=pending_review,
            status="Success",
        )
    )
    db.commit()
    return {"inserted": inserted, "updated": updated, "pending_review": pending_review}

