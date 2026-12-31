from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import User, AuditLog, now, ROLES
from ..security import hash_pw, check_pw, make_token, current_user, require_roles

router = APIRouter(prefix="/auth", tags=["auth"])
class Register(BaseModel):
    email: EmailStr; password: str = Field(min_length=8); full_name: str = Field(min_length=2)
    language: str = Field("bn", pattern="^(bn|en)$"); consent: bool

@router.post("/register", status_code=201)
def register(b: Register, db: Session = Depends(get_db)):
    if not b.consent: raise HTTPException(422, "Consent to data processing is required")
    if db.scalar(select(User).where(User.email == b.email.lower())):
        raise HTTPException(409, "Email already registered")
    u = User(email=b.email.lower(), password_hash=hash_pw(b.password), full_name=b.full_name,
             language=b.language, role="farmer", consent_at=now())   # role is never client-chosen
    db.add(u); db.commit()
    return {"id": u.id, "email": u.email, "role": u.role}

@router.post("/login")
def login(f: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    u = db.scalar(select(User).where(User.email == f.username.lower()))
    if not u or not check_pw(f.password, u.password_hash):
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": make_token(u.id), "token_type": "bearer", "role": u.role}

@router.get("/me")
def me(u: User = Depends(current_user)):
    return {"id": u.id, "email": u.email, "full_name": u.full_name, "role": u.role, "language": u.language}

@router.patch("/users/{uid}/role")
def set_role(uid: int, role: str, admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    if role not in ROLES: raise HTTPException(422, "Unknown role")
    u = db.get(User, uid)
    if not u: raise HTTPException(404, "User not found")
    u.role = role; db.add(AuditLog(user_id=admin.id, action="set_role", detail=f"user {uid} -> {role}")); db.commit()
    return {"id": u.id, "role": u.role}

@router.delete("/me", status_code=204)   # data deletion option
def delete_me(u: User = Depends(current_user), db: Session = Depends(get_db)):
    db.add(AuditLog(user_id=None, action="self_delete", detail=f"user {u.id}")); db.delete(u); db.commit()
