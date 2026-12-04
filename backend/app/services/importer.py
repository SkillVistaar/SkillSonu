"""
Official-source CSV/Excel import & scheduled synchronization service.
Supports Daily, Weekly, Monthly, and Yearly sync cadences.
"""
import csv
import io
import uuid
from datetime import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session
from app import models
from app.services.affiliation_rules import (
    evaluate_affiliation_eligibility,
    find_duplicate_institution,
    record_field_change,
)


def import_csv_bytes(
    db: Session,
    raw_bytes: bytes,
    source_name: str = "CSV Upload",
    changed_by: str = "admin",
) -> Dict[str, Any]:
    text = raw_bytes.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    inserted = 0
    updated = 0
    pending_review = 0
    duplicates_flagged = 0

    for row in reader:
        official_name = (row.get("official_name") or row.get("College Name") or "").strip()
        if not official_name:
            continue

        aishe_code = (row.get("aishe_code") or row.get("AISHE Code") or "").strip() or None
        affiliated_uni = (
            row.get("affiliated_university_name")
            or row.get("Affiliated University")
            or ""
        ).strip() or None
        state_name = (row.get("state") or row.get("State") or "").strip() or None
        district_name = (row.get("district") or row.get("District") or "").strip() or None

        eligible, uni, reason = evaluate_affiliation_eligibility(db, official_name, affiliated_uni)
        if not eligible:
            db.add(
                models.InstitutionPendingReview(
                    proposed_name=official_name,
                    aishe_code=aishe_code,
                    state_name=state_name,
                    district_name=district_name,
                    affiliated_university_name=affiliated_uni,
                    reason=reason,
                    official_source=source_name,
                )
            )
            pending_review += 1
            continue

        dup = find_duplicate_institution(db, official_name, aishe_code, state_name)
        if dup:
            existing, match_reason = dup
            record_field_change(
                db,
                existing.id,
                "data_source",
                existing.data_source,
                source_name,
                changed_by=changed_by,
                source_reference=match_reason,
            )
            existing.data_source = source_name
            existing.updated_at = datetime.utcnow()
            updated += 1
            duplicates_flagged += 1
            continue

        inst = models.Institution(
            institution_uid=f"SV-INST-{uuid.uuid4().hex[:8].upper()}",
            official_name=official_name,
            aishe_code=aishe_code,
            university_id=uni.id if uni else None,
            operational_status="Active",
            record_status="Listed",
            data_source=source_name,
            import_mode="CSV Import",
        )
        db.add(inst)
        db.flush()

        db.add(
            models.InstitutionAffiliation(
                institution_id=inst.id,
                university_id=uni.id if uni else None,
                affiliated_university_name=uni.name if uni else affiliated_uni,
                university_type=uni.university_type if uni else None,
                university_government_status=True if uni else False,
                affiliation_status="Pending Verification",
                official_affiliation_source=source_name,
            )
        )
        inserted += 1

    db.add(
        models.InstitutionSyncLog(
            source_code=source_name[:50],
            frequency="Manual Import",
            records_checked=inserted + updated + pending_review,
            new_detected=inserted,
            updated_count=updated,
            pending_review_count=pending_review,
            status="Success",
            notes=f"Duplicates matched & updated non-destructively: {duplicates_flagged}",
        )
    )
    db.commit()
    return {
        "inserted": inserted,
        "updated": updated,
        "pending_review": pending_review,
        "duplicates_matched": duplicates_flagged,
    }

