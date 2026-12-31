"""Usage: python -m app.create_admin you@example.com 'StrongPassword'"""
import sys
from sqlalchemy import select
from .db import Base, engine, SessionLocal
from .models import User, now
from .security import hash_pw
Base.metadata.create_all(engine)
email, pw = sys.argv[1].lower(), sys.argv[2]
with SessionLocal() as db:
    u = db.scalar(select(User).where(User.email == email))
    if u: u.role = "admin"
    else: db.add(User(email=email, password_hash=hash_pw(pw), full_name="Admin", role="admin", consent_at=now()))
    db.commit(); print("admin ready:", email)
