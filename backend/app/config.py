import os
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./ricecare.db")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-insecure-key")
INFERENCE_URL = os.getenv("INFERENCE_URL", "http://127.0.0.1:8000")
INFERENCE_SERVICE_DIR = os.getenv("INFERENCE_SERVICE_DIR", "../inference-service")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
TOKEN_HOURS = 12
