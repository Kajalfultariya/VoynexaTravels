from fastapi.middleware.cors import CORSMiddleware
from typing import Literal
from psycopg.types.json import Jsonb
from fastapi import FastAPI, Depends
from pydantic import BaseModel, Field
from db import q, init_db, pool
from auth import router, admin
from limit import limit

app = FastAPI(title="voynexa API")
# Website addresses allowed to call this API from the browser
app.add_middleware(CORSMiddleware, allow_origins=["https://www.voynexa.com", "https://voynexa.com"],
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(router)

@app.on_event("startup")
def init():
    init_db()

@app.on_event("shutdown")
def close():
    pool.close()

@app.get("/api/health")
def health():
    q("SELECT 1")
    return {"database": "ok"}

class Destination(BaseModel):
    name: str = Field(min_length=1)
    country: str = Field(min_length=1)
    description: str = Field(min_length=1)
    image_url: str = ""
    price: int = Field(ge=0)
    months: list[int] = []
    tags: list[str] = []

class Guide(BaseModel):
    title: str = Field(min_length=1)
    body: str = Field(min_length=1)

class Enquiry(BaseModel):
    kind: Literal["contact", "flight", "trip"]
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    phone: str = Field("", max_length=30)
    details: dict[str, str] = {}

@app.get("/api/destinations")
def destinations(search: str = "", month: int | None = None, tag: str = ""):
    return q("""SELECT * FROM destinations
      WHERE (name ILIKE %s OR country ILIKE %s)
      AND (%s::int IS NULL OR %s::int = ANY(months))
      AND (%s::text = '' OR %s = ANY(tags)) ORDER BY id DESC""",
      (f"%{search}%", f"%{search}%", month, month, tag, tag))

@app.get("/api/guides")
def guides():
    return q("SELECT * FROM guides ORDER BY id DESC")

@app.post("/api/enquiries", status_code=201)
def enquire(e: Enquiry):
    if e.details.pop("website", ""):  # hidden field that only bots fill in
        return {"ok": True}
    limit("enquiry:" + e.email.lower(), 5)
    q("INSERT INTO enquiries(kind,name,email,phone,details) VALUES(%s,%s,%s,%s,%s)",
      (e.kind, e.name, e.email, e.phone, Jsonb(e.details)), False)
    return {"ok": True}

@app.get("/api/admin/enquiries", dependencies=[Depends(admin)])
def enquiries():
    return q("SELECT * FROM enquiries ORDER BY id DESC")

@app.post("/api/admin/destinations", dependencies=[Depends(admin)])
def add_destination(d: Destination):
    q("INSERT INTO destinations(name,country,description,image_url,price,months,tags) VALUES(%s,%s,%s,%s,%s,%s,%s)",
      tuple(d.model_dump().values()), False)
    return {"ok": True}

@app.post("/api/admin/guides", dependencies=[Depends(admin)])
def add_guide(g: Guide):
    q("INSERT INTO guides(title,body) VALUES(%s,%s)", (g.title, g.body), False)
    return {"ok": True}

@app.delete("/api/admin/{table}/{item_id}", dependencies=[Depends(admin)])
def remove(table: Literal["destinations", "guides", "enquiries"], item_id: int):
    q(f"DELETE FROM {table} WHERE id=%s", (item_id,), False)
    return {"ok": True}
