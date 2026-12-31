import json, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def load_config() -> dict:
    path = Path(os.getenv("RICECARE_CONFIG", ROOT / "config.json"))
    with open(path, encoding="utf-8") as f:
        cfg = json.load(f)
    if os.getenv("RICECARE_WEIGHTS"):
        cfg["weights_path"] = os.environ["RICECARE_WEIGHTS"]
    if os.getenv("RICECARE_DEVICE"):
        cfg["device"] = os.environ["RICECARE_DEVICE"]
    wp = Path(cfg["weights_path"])
    cfg["weights_path"] = str(wp if wp.is_absolute() else ROOT / wp)
    return cfg
