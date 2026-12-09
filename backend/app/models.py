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
from sqlalchemy.orm import relationship
from app.database import Base


# === Geographical Hierarchy ===
class State(Base):
    __tablename__ = "states"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False, index=True)
    is_union_territory = Column(Boolean, default=False)
    districts = relationship("District", back_populates="state")


class District(Base):
    __tablename__ = "districts"
    id = Column(Integer, primary_key=True, index=True)
    state_id = Column(Integer, ForeignKey("states.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False, index=True)
    state = relationship("State", back_populates="districts")
    cities = relationship("City", back_populates="district")


class City(Base):
    __tablename__ = "cities"
    id = Column(Integer, primary_key=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=False, index=True)
    subdistrict_block = Column(String(120), nullable=True, index=True)
    name = Column(String(120), nullable=False, index=True)
    district = relationship("District", back_populates="cities")


# === Classification & Governance Taxonomies ===
class InstitutionCategory(Base):
    __tablename__ = "institution_categories"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)
    name = Column(String(160), unique=True, nullable=False, index=True)
    subcategories = relationship("InstitutionSubcategory", back_populates="category")


class InstitutionSubcategory(Base):
    __tablename__ = "institution_subcategories"
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("institution_categories.id"), nullable=False, index=True)
    name = Column(String(180), nullable=False, index=True)
    category = relationship("InstitutionCategory", back_populates="subcategories")


class InstitutionManagementType(Base):
    __tablename__ = "institution_management_types"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)


class InstitutionOwnershipType(Base):
    __tablename__ = "institution_ownership_types"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)


class InstitutionAcademicStream(Base):
    __tablename__ = "institution_academic_streams"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), unique=True, nullable=False)


class InstitutionDiscipline(Base):
    __tablename__ = "institution_disciplines"
    id = Column(Integer, primary_key=True, index=True)
    stream_id = Column(Integer, ForeignKey("institution_academic_streams.id"), nullable=False)
    name = Column(String(160), nullable=False)


class InstitutionProgram(Base):
    __tablename__ = "institution_programs"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    discipline_id = Column(Integer, ForeignKey("institution_disciplines.id"), nullable=True)
    program_name = Column(String(200), nullable=False)
    level = Column(String(80), nullable=True)


class RegulatoryBody(Base):
    __tablename__ = "regulatory_bodies"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(30), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    website = Column(String(255), nullable=True)


# === Government University Eligibility Master ===
class University(Base):
    __tablename__ = "universities"
    id = Column(Integer, primary_key=True, index=True)
    university_uid = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False, index=True)
    university_type = Column(String(120), nullable=False, index=True)
    government_establishment_status = Column(Boolean, default=False, nullable=False)
    state_name = Column(String(120), nullable=True, index=True)
    district_name = Column(String(120), nullable=True)
    official_website = Column(String(255), nullable=True)
    ugc_recognition_info = Column(String(255), nullable=True)
    affiliating_authority_status = Column(Boolean, default=False, nullable=False)
    official_source = Column(String(255), nullable=True)
    verification_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


# === Core Institution Registry ===
class Institution(Base):
    __tablename__ = "institutions"
    id = Column(Integer, primary_key=True, index=True)
    institution_uid = Column(String(64), unique=True, nullable=False, index=True)
    official_name = Column(String(300), nullable=False, index=True)
    previous_name = Column(String(300), nullable=True)
    common_name = Column(String(200), nullable=True)
    institution_username = Column(String(120), unique=True, nullable=True)

    category_id = Column(Integer, ForeignKey("institution_categories.id"), nullable=True, index=True)
    subcategory_id = Column(Integer, ForeignKey("institution_subcategories.id"), nullable=True)
    institution_type = Column(String(120), nullable=True, index=True)
    national_classification = Column(String(30), nullable=True)
    management_type_id = Column(Integer, ForeignKey("institution_management_types.id"), nullable=True, index=True)
    ownership_type_id = Column(Integer, ForeignKey("institution_ownership_types.id"), nullable=True)
    institution_level = Column(String(120), nullable=True)

    university_id = Column(Integer, ForeignKey("universities.id"), nullable=True, index=True)
    parent_institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=True)

    aishe_code = Column(String(50), nullable=True, index=True)
    establishment_year = Column(Integer, nullable=True)
    website = Column(String(255), nullable=True)
    official_email = Column(String(180), nullable=True)
    contact_number = Column(String(50), nullable=True)

    operational_status = Column(String(40), default="Active", index=True)
    record_status = Column(String(60), default="Listed", index=True)
    data_source = Column(String(255), nullable=True)
    import_mode = Column(String(80), default="Manual")
    last_verified_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("ix_institutions_name_aishe", "official_name", "aishe_code"),
    )


class InstitutionAffiliation(Base):
    __tablename__ = "institution_affiliations"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    university_id = Column(Integer, ForeignKey("universities.id"), nullable=True, index=True)
    affiliated_university_name = Column(String(255), nullable=True)
    university_type = Column(String(120), nullable=True)
    university_government_status = Column(Boolean, default=False)
    affiliation_reference_number = Column(String(120), nullable=True)
    affiliation_validity_period = Column(String(120), nullable=True)
    affiliation_academic_session = Column(String(40), nullable=True)
    affiliation_status = Column(String(60), default="Pending Verification", index=True)
    official_affiliation_source = Column(String(255), nullable=True)
    last_verification_date = Column(DateTime, nullable=True)
    next_verification_date = Column(DateTime, nullable=True)


class InstitutionRecognition(Base):
    __tablename__ = "institution_recognition"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    regulatory_body_id = Column(Integer, ForeignKey("regulatory_bodies.id"), nullable=True)
    ugc_recognition_details = Column(String(255), nullable=True)
    aicte_approval_details = Column(String(255), nullable=True)
    other_recognition_details = Column(String(255), nullable=True)


class InstitutionAccreditation(Base):
    __tablename__ = "institution_accreditations"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    naac_grade = Column(String(20), nullable=True)
    nba_accreditation = Column(String(120), nullable=True)
    valid_until = Column(DateTime, nullable=True)


class InstitutionAddress(Base):
    __tablename__ = "institution_addresses"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    state_id = Column(Integer, ForeignKey("states.id"), nullable=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=True, index=True)
    city_id = Column(Integer, ForeignKey("cities.id"), nullable=True)
    subdistrict_block = Column(String(120), nullable=True)
    village_locality = Column(String(180), nullable=True)
    complete_address = Column(Text, nullable=True)
    pin_code = Column(String(12), nullable=True, index=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)


class InstitutionDocument(Base):
    __tablename__ = "institution_documents"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    document_type = Column(String(100), nullable=False)
    file_reference = Column(String(500), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)


class InstitutionVerification(Base):
    __tablename__ = "institution_verification"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    verification_status = Column(String(60), default="Listed", index=True)
    confidence_score = Column(Float, nullable=True)
    missing_fields_summary = Column(Text, nullable=True)
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)


class InstitutionStatusHistory(Base):
    __tablename__ = "institution_status_history"
    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False, index=True)
    field_name = Column(String(100), nullable=False)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    changed_by = Column(String(120), default="system")
    source_reference = Column(String(255), nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow)


class InstitutionDataSource(Base):
    __tablename__ = "institution_data_sources"
    id = Column(Integer, primary_key=True, index=True)
    source_code = Column(String(50), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    official_url = Column(String(255), nullable=True)
    availability_status = Column(String(100), nullable=False)
    cadence = Column(String(30), default="Monthly")
    last_import_status = Column(String(60), nullable=True)
    last_imported_at = Column(DateTime, nullable=True)


class InstitutionSyncSchedule(Base):
    __tablename__ = "institution_sync_schedules"
    id = Column(Integer, primary_key=True, index=True)
    frequency = Column(String(30), unique=True, nullable=False)  # Daily, Weekly, Monthly, Yearly
    scope_description = Column(String(255), nullable=False)
    enabled = Column(Boolean, default=True)
    last_run_at = Column(DateTime, nullable=True)
    last_status = Column(String(40), nullable=True)


class InstitutionSyncLog(Base):
    __tablename__ = "institution_sync_logs"
    id = Column(Integer, primary_key=True, index=True)
    source_code = Column(String(50), nullable=False)
    frequency = Column(String(30), nullable=False)
    records_checked = Column(Integer, default=0)
    new_detected = Column(Integer, default=0)
    updated_count = Column(Integer, default=0)
    pending_review_count = Column(Integer, default=0)
    status = Column(String(40), default="Success")
    notes = Column(Text, nullable=True)
    executed_at = Column(DateTime, default=datetime.utcnow)


class InstitutionPendingReview(Base):
    __tablename__ = "institution_pending_reviews"
    id = Column(Integer, primary_key=True, index=True)
    proposed_name = Column(String(300), nullable=False)
    aishe_code = Column(String(50), nullable=True)
    state_name = Column(String(120), nullable=True)
    district_name = Column(String(120), nullable=True)
    affiliated_university_name = Column(String(255), nullable=True)
    reason = Column(String(255), nullable=False)
    official_source = Column(String(255), nullable=True)
    review_status = Column(String(40), default="Pending Review", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class InstitutionNewRequest(Base):
    __tablename__ = "institution_new_requests"
    id = Column(Integer, primary_key=True, index=True)
    requested_name = Column(String(300), nullable=False)
    category_name = Column(String(160), nullable=True)
    management_type = Column(String(120), nullable=True)
    affiliated_university_name = Column(String(255), nullable=True)
    state_name = Column(String(120), nullable=True)
    district_name = Column(String(120), nullable=True)
    city_name = Column(String(120), nullable=True)
    requester_email = Column(String(180), nullable=True)
    aishe_code = Column(String(50), nullable=True)
    status = Column(String(40), default="Registration Requested", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class InstitutionDuplicateCandidate(Base):
    __tablename__ = "institution_duplicate_candidates"
    id = Column(Integer, primary_key=True, index=True)
    primary_institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False)
    duplicate_institution_id = Column(Integer, ForeignKey("institutions.id"), nullable=False)
    match_reason = Column(String(255), nullable=False)
    confidence = Column(Float, default=0.8)
    status = Column(String(40), default="Open", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class PlatformUser(Base):
    __tablename__ = "platform_users"
    id = Column(Integer, primary_key=True, index=True)
    user_uid = Column(String(64), unique=True, nullable=False, index=True)
    role = Column(String(40), nullable=False, index=True)
    role_name = Column(String(80), nullable=False)
    username = Column(String(120), unique=True, nullable=False, index=True)
    email = Column(String(180), unique=True, nullable=False, index=True)
    mobile = Column(String(20), nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    status = Column(String(30), default="Active", index=True)
    warnings_json = Column(Text, default="[]")
    profile_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

