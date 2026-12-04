from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from app.database import Base


# === Extended Geographical Hierarchy (Subdistrict / Block / Village) ===
class Subdistrict(Base):
    __tablename__ = "subdistricts"
    id = Column(Integer, primary_key=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False, index=True)


class Block(Base):
    __tablename__ = "blocks"
    id = Column(Integer, primary_key=True, index=True)
    subdistrict_id = Column(Integer, ForeignKey("subdistricts.id"), nullable=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False, index=True)


class Village(Base):
    __tablename__ = "villages"
    id = Column(Integer, primary_key=True, index=True)
    block_id = Column(Integer, ForeignKey("blocks.id"), nullable=True, index=True)
    name = Column(String(140), nullable=False, index=True)
    panchayat_name = Column(String(140), nullable=True)


# === School Classification & Governance Taxonomies ===
class SchoolCategory(Base):
    __tablename__ = "school_categories"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)
    name = Column(String(160), unique=True, nullable=False, index=True)


class SchoolSubcategory(Base):
    __tablename__ = "school_subcategories"
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("school_categories.id"), nullable=False, index=True)
    name = Column(String(180), nullable=False, index=True)


class SchoolManagementType(Base):
    __tablename__ = "school_management_types"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)


class SchoolOwnershipType(Base):
    __tablename__ = "school_ownership_types"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)


class EducationLevel(Base):
    __tablename__ = "education_levels"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    default_class_range = Column(String(80), nullable=True)


class EducationBoard(Base):
    __tablename__ = "education_boards"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(40), unique=True, nullable=False)
    name = Column(String(220), unique=True, nullable=False, index=True)
    scope = Column(String(80), nullable=True)


# === Core School Registry ===
class School(Base):
    __tablename__ = "schools"
    id = Column(Integer, primary_key=True, index=True)
    school_uid = Column(String(64), unique=True, nullable=False, index=True)
    official_name = Column(String(300), nullable=False, index=True)
    previous_name = Column(String(300), nullable=True)
    common_name = Column(String(200), nullable=True)
    school_username = Column(String(120), unique=True, nullable=True)

    category_id = Column(Integer, ForeignKey("school_categories.id"), nullable=True, index=True)
    subcategory_id = Column(Integer, ForeignKey("school_subcategories.id"), nullable=True)
    school_type = Column(String(120), nullable=True)
    establishment_year = Column(Integer, nullable=True)
    opening_year = Column(Integer, nullable=True)

    management_type_id = Column(Integer, ForeignKey("school_management_types.id"), nullable=True, index=True)
    ownership_type_id = Column(Integer, ForeignKey("school_ownership_types.id"), nullable=True)
    govt_private_classification = Column(String(60), nullable=True, index=True)
    managing_authority = Column(String(220), nullable=True)
    parent_organisation = Column(String(220), nullable=True)

    udise_code = Column(String(30), nullable=True, index=True)
    medium_of_instruction = Column(String(120), nullable=True)
    curriculum_type = Column(String(120), nullable=True)
    co_education_status = Column(String(40), nullable=True)
    day_boarding_status = Column(String(60), nullable=True)

    website = Column(String(255), nullable=True)
    official_email = Column(String(180), nullable=True)
    contact_number = Column(String(50), nullable=True)
    principal_details = Column(String(220), nullable=True)

    operational_status = Column(String(40), default="Active", index=True)
    record_status = Column(String(60), default="Listed", index=True)
    data_source = Column(String(255), nullable=True)
    last_verified_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("ix_schools_name_udise", "official_name", "udise_code"),
    )


class SchoolClass(Base):
    __tablename__ = "school_classes"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    education_level_id = Column(Integer, ForeignKey("education_levels.id"), nullable=True)
    classes_available = Column(String(120), nullable=False)


class SchoolBoardAffiliation(Base):
    __tablename__ = "school_board_affiliations"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    board_id = Column(Integer, ForeignKey("education_boards.id"), nullable=True)
    board_name = Column(String(220), nullable=True)
    affiliation_number = Column(String(100), nullable=True)
    affiliation_status = Column(String(60), default="Pending Verification", index=True)


class SchoolStream(Base):
    __tablename__ = "school_streams"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    stream_name = Column(String(120), nullable=False)


class SchoolSubject(Base):
    __tablename__ = "school_subjects"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    subject_name = Column(String(140), nullable=False)


class SchoolRecognition(Base):
    __tablename__ = "school_recognition"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    recognition_number = Column(String(120), nullable=True)
    recognition_authority = Column(String(220), nullable=True)
    recognition_validity = Column(String(120), nullable=True)
    recognition_status = Column(String(60), default="Pending Verification", index=True)
    state_education_registration = Column(String(120), nullable=True)
    regulatory_approvals = Column(String(255), nullable=True)


class SchoolDocument(Base):
    __tablename__ = "school_documents"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    document_type = Column(String(100), nullable=False)
    file_reference = Column(String(500), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)


class SchoolVerification(Base):
    __tablename__ = "school_verification"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    verification_status = Column(String(60), default="Listed", index=True)
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)


class SchoolAddress(Base):
    __tablename__ = "school_addresses"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    state_id = Column(Integer, ForeignKey("states.id"), nullable=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=True, index=True)
    subdistrict_id = Column(Integer, ForeignKey("subdistricts.id"), nullable=True)
    block_id = Column(Integer, ForeignKey("blocks.id"), nullable=True)
    city_id = Column(Integer, ForeignKey("cities.id"), nullable=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=True)
    panchayat = Column(String(140), nullable=True)
    ward = Column(String(80), nullable=True)
    locality = Column(String(180), nullable=True)
    complete_address = Column(Text, nullable=True)
    pin_code = Column(String(12), nullable=True, index=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)


class SchoolDataSource(Base):
    __tablename__ = "school_data_sources"
    id = Column(Integer, primary_key=True, index=True)
    source_code = Column(String(50), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    official_url = Column(String(255), nullable=True)
    cadence = Column(String(30), default="Monthly")
    last_imported_at = Column(DateTime, nullable=True)


class SchoolStatusHistory(Base):
    __tablename__ = "school_status_history"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False, index=True)
    field_name = Column(String(100), nullable=False)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    changed_by = Column(String(120), default="system")
    changed_at = Column(DateTime, default=datetime.utcnow)


class SchoolSyncHistory(Base):
    __tablename__ = "school_sync_history"
    id = Column(Integer, primary_key=True, index=True)
    source_code = Column(String(50), nullable=False)
    frequency = Column(String(30), nullable=False)
    records_checked = Column(Integer, default=0)
    new_detected = Column(Integer, default=0)
    updated_count = Column(Integer, default=0)
    pending_review_count = Column(Integer, default=0)
    status = Column(String(40), default="Success")
    executed_at = Column(DateTime, default=datetime.utcnow)


class SchoolPendingReview(Base):
    __tablename__ = "school_pending_reviews"
    id = Column(Integer, primary_key=True, index=True)
    proposed_name = Column(String(300), nullable=False)
    udise_code = Column(String(30), nullable=True)
    recognition_authority = Column(String(220), nullable=True)
    reason = Column(String(255), nullable=False)
    official_source = Column(String(255), nullable=True)
    review_status = Column(String(40), default="Pending Review", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SchoolNewRequest(Base):
    __tablename__ = "school_new_requests"
    id = Column(Integer, primary_key=True, index=True)
    requested_name = Column(String(300), nullable=False)
    udise_code = Column(String(30), nullable=True)
    education_board = Column(String(220), nullable=True)
    recognition_authority = Column(String(220), nullable=True)
    state_name = Column(String(120), nullable=True)
    district_name = Column(String(120), nullable=True)
    requester_email = Column(String(180), nullable=True)
    status = Column(String(40), default="Registration Requested", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SchoolDuplicateCandidate(Base):
    __tablename__ = "school_duplicate_candidates"
    id = Column(Integer, primary_key=True, index=True)
    primary_school_id = Column(Integer, ForeignKey("schools.id"), nullable=False)
    duplicate_school_id = Column(Integer, ForeignKey("schools.id"), nullable=False)
    match_reason = Column(String(255), nullable=False)
    status = Column(String(40), default="Open", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

