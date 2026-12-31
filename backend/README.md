# RiceCare AI – Backend (Module 2)
    cd backend
    python -m venv venv && venv\Scripts\activate      (Mac/Linux: source venv/bin/activate)
    pip install -r requirements.txt
    copy .env.example .env   (set SECRET_KEY; env vars are read from your shell/OS)
    python -m app.create_admin you@example.com "StrongPassword"
    uvicorn app.main:app --port 8001
Keep the inference service running on port 8000. Docs: http://127.0.0.1:8001/docs
