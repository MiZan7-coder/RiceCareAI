from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException
from ai.inference import Engine
from ai.preprocessing import InvalidImage

state = {}


@asynccontextmanager
async def lifespan(app):
    state["engine"] = Engine()
    yield

app = FastAPI(title="RiceCare AI Inference Service",
              version="1", lifespan=lifespan)


@app.get("/api/v1/health")
def health():
    e = state["engine"]
    return {"status": "ok", "model_version": e.cfg["model_version"], "classes": e.cfg["class_names"]}


@app.post("/api/v1/predict")
async def predict(file: UploadFile = File(...), explain: bool = True):
    try:
        return state["engine"].predict(await file.read(), explain)
    except InvalidImage as e:
        raise HTTPException(
            422, {"code": e.code, "message_en": e.message_en, "message_bn": e.message_bn})
