from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Disease, Recommendation, AuditLog, User
from ..security import require_roles

router = APIRouter(tags=["diseases"])
NO_VERIFIED_BN = "নিরাপদ ও যাচাইকৃত রাসায়নিক পরামর্শ বর্তমানে পাওয়া যাচ্ছে না। নিকটস্থ কৃষি কর্মকর্তার পরামর্শ নিন।"
NO_VERIFIED_EN = "Safe, verified chemical guidance is currently unavailable. Please consult your nearest agricultural officer."


@router.get("/diseases")
def diseases(db: Session = Depends(get_db)):
    return [{"class_key": d.class_key, "name_en": d.name_en, "name_bn": d.name_bn, "causes": d.causes, "solutions": d.solutions} for d in db.scalars(select(Disease))]


@router.get("/diseases/{key}/recommendations")
def recs(key: str, lang: str = "bn", db: Session = Depends(get_db)):
    d = db.scalar(select(Disease).where(Disease.class_key == key))
    if not d:
        raise HTTPException(404, "Unknown disease")
    rows = db.scalars(select(Recommendation).where(Recommendation.disease_id == d.id,
                                                   # approved only
                                                   Recommendation.language == lang, Recommendation.status == "approved")).all()
    out = {}
    for r in rows:
        out.setdefault(r.category, []).append({"content": r.content, "active_ingredient": r.active_ingredient,
                                               "product_name": r.product_name, "dose": r.dose, "crop_stage": r.crop_stage, "safety": r.safety,
                                               "source": r.source_ref, "verified_on": r.verified_on})
    if "chemical" not in out:
        out["chemical_unavailable_notice"] = NO_VERIFIED_BN if lang == "bn" else NO_VERIFIED_EN
    return out


class RecIn(BaseModel):
    disease_key: str
    category: str
    language: str
    content: str
    active_ingredient: str | None = None
    product_name: str | None = None
    dose: str | None = None
    crop_stage: str | None = None
    safety: str | None = None
    source_ref: str | None = None
    verified_on: date | None = None


@router.post("/recommendations", status_code=201)
def create_rec(b: RecIn, u: User = Depends(require_roles("expert", "admin")), db: Session = Depends(get_db)):
    d = db.scalar(select(Disease).where(Disease.class_key == b.disease_key))
    if not d:
        raise HTTPException(404, "Unknown disease")
    r = Recommendation(disease_id=d.id, created_by=u.id, status="pending",
                       **b.model_dump(exclude={"disease_key"}))
    db.add(r)
    db.commit()
    return {"id": r.id, "status": r.status}


@router.post("/recommendations/{rid}/{action}")
def review(rid: int, action: str, u: User = Depends(require_roles("expert", "admin")), db: Session = Depends(get_db)):
    r = db.get(Recommendation, rid)
    if not r or action not in ("approve", "reject"):
        raise HTTPException(404, "Not found")
    if action == "approve" and r.category == "chemical" and not (r.source_ref and r.verified_on and r.safety):
        raise HTTPException(
            422, "Chemical guidance needs a source, verification date and safety text before approval")
    r.status, r.approved_by = (
        "approved" if action == "approve" else "rejected"), u.id
    db.add(AuditLog(user_id=u.id,
           action=f"recommendation_{action}", detail=str(rid)))
    db.commit()
    return {"id": r.id, "status": r.status}
