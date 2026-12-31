from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Disease, AgriculturalRecommendation

router = APIRouter(
    prefix="/diseases",
    tags=["diseases"]
)


@router.get("")
def get_all_diseases(db: Session = Depends(get_db)):
    diseases = db.query(Disease).all()
    # এখানে causes এবং solutions যোগ করা হয়েছে
    return [
        {
            "class_key": d.class_key,
            "name_en": d.name_en,
            "name_bn": d.name_bn,
            "causes": d.causes,
            "solutions": d.solutions
        }
        for d in diseases
    ]


@router.get("/{class_key}")
def get_disease(class_key: str, db: Session = Depends(get_db)):
    disease = db.query(Disease).filter(Disease.class_key == class_key).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Disease not found")

    # এখানেও causes এবং solutions যোগ করা হয়েছে
    return {
        "class_key": disease.class_key,
        "name_en": disease.name_en,
        "name_bn": disease.name_bn,
        "causes": disease.causes,
        "solutions": disease.solutions
    }


@router.get("/{class_key}/recommendations")
def get_recommendations(class_key: str, lang: str = "bn", db: Session = Depends(get_db)):
    disease = db.query(Disease).filter(Disease.class_key == class_key).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Disease not found")

    recs = db.query(AgriculturalRecommendation).filter(
        AgriculturalRecommendation.disease_id == disease.id,
        AgriculturalRecommendation.language == lang,
        AgriculturalRecommendation.status == "approved"
    ).all()

    result = {
        "explanation": [],
        "cultural": [],
        "biological": [],
        "chemical": [],
        "fertilizer": [],
        "chemical_unavailable_notice": ""
    }

    has_chemical = False
    for r in recs:
        item = {
            "content": r.content,
            "active_ingredient": r.active_ingredient,
            "dose": r.dose,
            "crop_stage": r.crop_stage,
            "safety": r.safety,
            "source": r.source_ref,
            "verified_on": r.verified_on
        }
        if r.category in result:
            result[r.category].append(item)
            if r.category == "chemical":
                has_chemical = True

    if not has_chemical:
        result["chemical_unavailable_notice"] = "নিরাপদ ও যাচাইকৃত রাসায়নিক পরামর্শ বর্তমানে পাওয়া যাচ্ছে না। নিকটস্থ কৃষি কর্মকর্তার পরামর্শ নিন।" if lang == "bn" else "Safe and verified chemical recommendations are not currently available. Please consult your nearest agricultural officer."

    return result
