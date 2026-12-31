import json
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from sqlalchemy import select
from .config import INFERENCE_SERVICE_DIR
from .db import Base, engine, SessionLocal
from .models import Disease
from .routers import auth, predictions, diseases

def seed_diseases():
    """Disease list is read from the model's own config, so classes are never invented here."""
    base = Path(INFERENCE_SERVICE_DIR)
    cfg = json.loads((base / "config.json").read_text(encoding="utf-8"))
    names = json.loads((base / "data" / "disease_names.json").read_text(encoding="utf-8"))
    with SessionLocal() as db:
        have = {d.class_key for d in db.scalars(select(Disease))}
        for k in cfg["class_names"]:
            if k not in have:
                n = names.get(k, {})
                db.add(Disease(class_key=k, name_en=n.get("en", k), name_bn=n.get("bn")))
        db.commit()

@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine); seed_diseases(); yield

app = FastAPI(title="RiceCare AI Backend", version="1", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS","http://localhost:3000").split(","),
                   allow_methods=["*"], allow_headers=["*"])
for r in (auth.router, predictions.router, diseases.router):
    app.include_router(r, prefix="/api/v1")
