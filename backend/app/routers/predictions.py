import uuid, httpx
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..config import INFERENCE_URL, UPLOAD_DIR
from ..db import get_db
from ..models import Prediction, User
from ..security import current_user

router = APIRouter(prefix="/predictions", tags=["predictions"])
ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}

@router.post("", status_code=201)
async def create(file: UploadFile = File(...), u: User = Depends(current_user), db: Session = Depends(get_db)):
    if file.content_type not in ALLOWED: raise HTTPException(415, "Only JPEG, PNG or WebP images are allowed")
    data = await file.read()
    try:
        async with httpx.AsyncClient(timeout=60) as c:
            r = await c.post(f"{INFERENCE_URL}/api/v1/predict", files={"file": ("leaf", data, file.content_type)})
    except httpx.HTTPError:
        raise HTTPException(503, "AI service is unavailable. Please try again later.")
    if r.status_code == 422: raise HTTPException(422, r.json()["detail"])   # bilingual image-quality message
    if r.status_code != 200: raise HTTPException(502, "AI service error")
    res = r.json()
    path = Path(UPLOAD_DIR) / f"{uuid.uuid4().hex}{ALLOWED[file.content_type]}"
    path.parent.mkdir(parents=True, exist_ok=True); path.write_bytes(data)
    p = Prediction(user_id=u.id, image_path=str(path), class_key=res["prediction"]["class_key"],
                   confidence=res["prediction"]["confidence"], status=res["status"],
                   model_version=res["model_version"], result=res)
    db.add(p); db.commit()
    return {"id": p.id, **res}

def _own(pid: int, u: User, db: Session) -> Prediction:
    p = db.get(Prediction, pid)
    if not p or (p.user_id != u.id and u.role not in ("expert", "admin")):
        raise HTTPException(404, "Prediction not found")
    return p

@router.get("")
def history(u: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Prediction).where(Prediction.user_id == u.id).order_by(Prediction.id.desc())).all()
    return [{"id": p.id, "class_key": p.class_key, "confidence": p.confidence, "status": p.status,
             "created_at": p.created_at} for p in rows]

@router.get("/{pid}")
def detail(pid: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    p = _own(pid, u, db); return {"id": p.id, "created_at": p.created_at, **p.result}

@router.get("/{pid}/image")   # private: only the owner or experts/admins
def image(pid: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    return FileResponse(_own(pid, u, db).image_path)
