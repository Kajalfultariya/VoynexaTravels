import os
from datetime import datetime, timedelta, timezone
import bcrypt, jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field, field_validator
from db import q
from limit import limit

SECRET = os.getenv("JWT_SECRET", "")
if len(SECRET) < 32:
    raise RuntimeError("Set JWT_SECRET (32+ characters) in backend/.env")
MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
router = APIRouter(prefix="/api/auth")
bearer = HTTPBearer(auto_error=False)

class Login(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str

    @field_validator("password")
    @classmethod
    def fits(cls, v):
        if len(v.encode()) > 72:
            raise ValueError("Password too long")
        return v

class Register(Login):
    name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8)

def hash_password(p):
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()

def session(u):
    exp = datetime.now(timezone.utc) + timedelta(minutes=MINUTES)
    token = jwt.encode({"sub": str(u["id"]), "exp": exp}, SECRET, algorithm="HS256")
    return {"token": token, "user": {k: u[k] for k in ("id", "name", "email", "role")}}

def current_user(cred: HTTPAuthorizationCredentials | None = Depends(bearer)):
    try:
        uid = int(jwt.decode(cred.credentials, SECRET, algorithms=["HS256"],
                             options={"require": ["exp", "sub"]})["sub"])
    except (AttributeError, jwt.InvalidTokenError, ValueError):
        raise HTTPException(401, "Please log in again")
    rows = q("SELECT id,name,email,role FROM users WHERE id=%s", (uid,))
    if not rows:
        raise HTTPException(401, "Please log in again")
    return rows[0]

def admin(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admins only")
    return user

@router.post("/register", status_code=201)
def register(d: Register):
    rows = q("""INSERT INTO users(name,email,password_hash) VALUES(%s,%s,%s)
      ON CONFLICT (email) DO NOTHING RETURNING *""",
      (d.name, d.email.lower(), hash_password(d.password)))
    if not rows:
        raise HTTPException(409, "That email is already registered")
    return session(rows[0])

@router.post("/login")
def login(d: Login):
    limit("login:" + d.email.lower(), 10)
    rows = q("SELECT * FROM users WHERE email=%s", (d.email.lower(),))
    if not rows or not bcrypt.checkpw(d.password.encode(), rows[0]["password_hash"].encode()):
        raise HTTPException(401, "Wrong email or password")
    return session(rows[0])

@router.get("/me")
def me(user=Depends(current_user)):
    return user
