"""Class labels come from config.json (single source of truth).
Display names live in data/disease_names.json and never affect prediction."""
import json
from .config import ROOT

def load_names() -> dict:
    with open(ROOT / "data" / "disease_names.json", encoding="utf-8") as f:
        return json.load(f)

def describe(class_key: str, names: dict) -> dict:
    return names.get(class_key, {"en": class_key.replace("_", " "), "bn": None})
