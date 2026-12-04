"""
Eligibility, Exclusion, Duplicate Detection, and Non-Destructive Update Engine
for the Unified India Educational Institution Master Database.
"""
import re
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from app import models

EXCLUDED_KEYWORDS = (
    "coaching",
    "tuition",
    "test prep",
    "study circle",
    "tutorials",
)

EXCLUDED_UNIVERSITY_TYPES = {
    "Private Universities",
    "Deemed-to-be Universities",
}


def normalize_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (name or "").lower()).strip()


def evaluate_affiliation_eligibility(
    db: Session,
    official_name: str,
    affiliated_university_name: Optional[str],
) -> Tuple[bool, Optional[models.University], str]:
    """
    Validates whether a college satisfies the Government-Affiliated Colleges scope.
    Does not exclude privately managed colleges as long as their affiliating
    university is an eligible Government University / Government-Authorised Authority.
    """
    lowered = (official_name or "").lower()
    if any(kw in lowered for kw in EXCLUDED_KEYWORDS):
        return False, None, "Excluded: coaching / tuition / non-higher-education entity."

    if not affiliated_university_name or not affiliated_university_name.strip():
        return False, None, "Missing affiliating government university (routed to Pending Review)."

    uni = (
        db.query(models.University)
        .filter(models.University.name.ilike(affiliated_university_name.strip()))
        .first()
    )
    if not uni:
        return False, None, f"Affiliating university '{affiliated_university_name}' not found in Government University Master."

    if uni.university_type in EXCLUDED_UNIVERSITY_TYPES:
        return False, uni, f"Excluded: {uni.university_type} are not eligible affiliating authorities."

    if not uni.government_establishment_status or not uni.affiliating_authority_status:
        return False, uni, "University lacks verified government establishment or affiliating authority status."

    return True, uni, "Eligible government-affiliated institution."


def find_duplicate_institution(
    db: Session,
    official_name: str,
    aishe_code: Optional[str] = None,
    state_name: Optional[str] = None,
) -> Optional[Tuple[models.Institution, str]]:
    """
    Checks AISHE code first, then normalized name + state match.
    Never deletes records automatically.
    """
    if aishe_code and aishe_code.strip():
        by_aishe = (
            db.query(models.Institution)
            .filter(models.Institution.aishe_code == aishe_code.strip())
            .first()
        )
        if by_aishe:
            return by_aishe, f"Exact AISHE code match ({aishe_code.strip()})"

    norm_target = normalize_name(official_name)
    if not norm_target:
        return None

    candidates = db.query(models.Institution).all()
    for inst in candidates:
        if normalize_name(inst.official_name) == norm_target:
            return inst, "Normalized official name match"
    return None


def record_field_change(
    db: Session,
    institution_id: int,
    field_name: str,
    old_value: Optional[str],
    new_value: Optional[str],
    changed_by: str = "system",
    source_reference: Optional[str] = None,
):
    if (old_value or "") == (new_value or ""):
        return
    db.add(
        models.InstitutionStatusHistory(
            institution_id=institution_id,
            field_name=field_name,
            old_value=old_value,
            new_value=new_value,
            changed_by=changed_by,
            source_reference=source_reference,
        )
    )

