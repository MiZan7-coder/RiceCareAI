import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["INFERENCE_SERVICE_DIR"] = os.path.join(os.path.dirname(__file__), "..", "..", "inference-service")
from fastapi.testclient import TestClient
from app.main import app


def test_flow():
    with TestClient(app) as c:
        body = {"email": "f@x.com", "password": "password123", "full_name": "Farmer A", "consent": True}
        assert c.post("/api/v1/auth/register", json=body).status_code == 201
        assert c.post("/api/v1/auth/register", json={**body, "consent": False}).status_code == 422
        tok = c.post("/api/v1/auth/login", data={"username": "f@x.com", "password": "password123"}).json()["access_token"]
        h = {"Authorization": f"Bearer {tok}"}
        assert c.get("/api/v1/auth/me", headers=h).json()["role"] == "farmer"
        assert len(c.get("/api/v1/diseases").json()) == 11
        r = c.get("/api/v1/diseases/Tungro/recommendations?lang=bn").json()
        assert "chemical_unavailable_notice" in r            # nothing approved -> honest notice
        assert c.post("/api/v1/recommendations", headers=h, json={}).status_code in (403, 422)  # farmer blocked
        assert c.post("/api/v1/predictions", headers=h, files={"file": ("a.txt", b"x", "text/plain")}).status_code == 415
