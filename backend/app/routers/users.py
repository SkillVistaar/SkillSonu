import hashlib
import hmac
import json
import os
import time
from datetime import datetime
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app import models
from app.database import get_db

router = APIRouter(tags=["Platform Users & Admin"])


def hash_password(password: str) -> str:
    salt = os.urandom(16).hex()
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return f"{salt}${dk}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, expected = stored.split("$", 1)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
        return hmac.compare_digest(dk, expected)
    except Exception:
        return False


def _strip_profile_files(profile: Dict[str, Any]) -> Dict[str, Any]:
    cleaned: Dict[str, Any] = {}
    for k, v in profile.items():
        if isinstance(v, dict) and "dataUrl" in v:
            copy = {fk: fv for fk, fv in v.items() if fk != "dataUrl"}
            if v.get("dataUrl"):
                copy["hasFile"] = True
            cleaned[k] = copy
        else:
            cleaned[k] = v
    return cleaned


def serialize_user(u: models.PlatformUser, include_files: bool = True) -> Dict[str, Any]:
    profile = json.loads(u.profile_json or "{}")
    if not include_files and isinstance(profile, dict):
        profile = _strip_profile_files(profile)
    return {
        "id": u.user_uid,
        "role": u.role,
        "roleName": u.role_name,
        "username": u.username,
        "email": u.email,
        "mobile": u.mobile,
        "status": u.status,
        "warnings": json.loads(u.warnings_json or "[]"),
        "profile": profile,
        "createdAt": u.created_at.isoformat() if u.created_at else None,
        "updatedAt": u.updated_at.isoformat() if u.updated_at else None,
    }


class UserSignupPayload(BaseModel):
    id: Optional[str] = None
    role: str
    roleName: str
    username: str
    email: str
    mobile: str
    password: str
    profile: Dict[str, Any] = {}


class UserLoginPayload(BaseModel):
    identifier: str
    password: str


class UserProfilePatch(BaseModel):
    profile: Dict[str, Any]


class UserWarnPayload(BaseModel):
    reason: str = "Official Admin Warning"


class UserStatusPayload(BaseModel):
    status: str


@router.get("/api/users/check-availability")
def check_user_availability(
    email: Optional[str] = None,
    mobile: Optional[str] = None,
    username: Optional[str] = None,
    db: Session = Depends(get_db),
):
    email_available = True
    mobile_available = True
    username_available = True

    if email:
        clean_email = email.strip().lower()
        if db.query(models.PlatformUser).filter(models.PlatformUser.email == clean_email).first():
            email_available = False

    if mobile:
        clean_mobile = "".join(ch for ch in mobile if ch.isdigit())[-10:]
        if clean_mobile and db.query(models.PlatformUser).filter(models.PlatformUser.mobile == clean_mobile).first():
            mobile_available = False

    if username:
        raw_u = username.strip().lower()
        with_at = raw_u if raw_u.startswith("@") else f"@{raw_u}"
        without_at = raw_u[1:] if raw_u.startswith("@") else raw_u
        if (
            db.query(models.PlatformUser)
            .filter(
                (models.PlatformUser.username == raw_u)
                | (models.PlatformUser.username == with_at)
                | (models.PlatformUser.username == without_at)
            )
            .first()
        ):
            username_available = False

    return {
        "emailAvailable": email_available,
        "mobileAvailable": mobile_available,
        "usernameAvailable": username_available,
    }


@router.post("/api/users/signup", status_code=201)
def signup_user(payload: UserSignupPayload, db: Session = Depends(get_db)):
    clean_email = payload.email.strip().lower()
    clean_username = payload.username.strip().lower()
    clean_mobile = "".join(ch for ch in payload.mobile if ch.isdigit())[-10:]

    if db.query(models.PlatformUser).filter(models.PlatformUser.email == clean_email).first():
        raise HTTPException(
            status_code=409,
            detail="This email address is already registered. Please sign in or use a different email.",
        )
    if clean_mobile and db.query(models.PlatformUser).filter(models.PlatformUser.mobile == clean_mobile).first():
        raise HTTPException(
            status_code=409,
            detail="This mobile number is already registered. Please sign in or use a different number.",
        )
    if db.query(models.PlatformUser).filter(models.PlatformUser.username == clean_username).first():
        raise HTTPException(
            status_code=409,
            detail="This username is already taken. Please choose a different username.",
        )

    user = models.PlatformUser(
        user_uid=payload.id or f"USR-{int(time.time() * 1000)}",
        role=payload.role,
        role_name=payload.roleName,
        username=clean_username,
        email=clean_email,
        mobile=clean_mobile,
        password_hash=hash_password(payload.password),
        status="Active",
        warnings_json="[]",
        profile_json=json.dumps(payload.profile),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return serialize_user(user)


@router.post("/api/users/login")
def login_user(payload: UserLoginPayload, db: Session = Depends(get_db)):
    raw = payload.identifier.strip().lower()
    with_at = raw if raw.startswith("@") else f"@{raw}"
    digits = "".join(ch for ch in raw if ch.isdigit())
    phone = digits[-10:] if len(digits) >= 10 else ""

    users = db.query(models.PlatformUser).all()
    matched = None
    for u in users:
        uname = (u.username or "").lower()
        if (
            u.email == raw
            or uname == raw
            or uname == with_at
            or (phone and u.mobile == phone)
        ):
            matched = u
            break

    if not matched or not verify_password(payload.password, matched.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return serialize_user(matched)


@router.get("/api/users/{user_uid}/session-check")
def check_user_session(user_uid: str, email: Optional[str] = None, db: Session = Depends(get_db)):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user and email:
        clean_email = email.strip().lower()
        user = db.query(models.PlatformUser).filter(models.PlatformUser.email == clean_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Account deleted or not found")
    return serialize_user(user)


@router.patch("/api/users/{user_uid}/profile")
def update_user_profile(user_uid: str, payload: UserProfilePatch, db: Session = Depends(get_db)):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    current = json.loads(user.profile_json or "{}")
    current.update(payload.profile)
    user.profile_json = json.dumps(current)
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)
    return serialize_user(user)


@router.get("/api/users/{user_uid}")
def get_single_user(user_uid: str, db: Session = Depends(get_db)):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return serialize_user(user, include_files=True)


@router.get("/api/admin/users")
def admin_list_users(include_files: bool = False, db: Session = Depends(get_db)):
    users = (
        db.query(models.PlatformUser)
        .order_by(models.PlatformUser.created_at.desc())
        .all()
    )
    return [serialize_user(u, include_files=include_files) for u in users]


@router.post("/api/admin/users/{user_uid}/warn")
def admin_warn_user(user_uid: str, payload: UserWarnPayload, db: Session = Depends(get_db)):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    warnings = json.loads(user.warnings_json or "[]")
    warnings.insert(0, {
        "id": f"WRN-{int(time.time() * 1000)}",
        "reason": payload.reason.strip() or "Official Admin Warning",
        "issuedAt": datetime.utcnow().isoformat(),
    })
    user.warnings_json = json.dumps(warnings)
    if user.status != "Suspended":
        user.status = "Warned"
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)
    return serialize_user(user)


@router.patch("/api/admin/users/{user_uid}/status")
def admin_update_status(user_uid: str, payload: UserStatusPayload, db: Session = Depends(get_db)):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.status = payload.status
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)
    return serialize_user(user)


@router.delete("/api/admin/users/{user_uid}")
def admin_delete_user(
    user_uid: str,
    email: Optional[str] = None,
    db: Session = Depends(get_db),
):
    user = db.query(models.PlatformUser).filter(models.PlatformUser.user_uid == user_uid).first()
    if not user and email:
        clean_email = email.strip().lower()
        user = db.query(models.PlatformUser).filter(models.PlatformUser.email == clean_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"deleted": True, "id": user_uid}
