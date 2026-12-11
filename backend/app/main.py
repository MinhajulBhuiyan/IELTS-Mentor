import uuid

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.db import get_db
from app.models import Essay
from app.schemas import EssayCreate, EssayOut

app = FastAPI(title="IELTS Mentor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/essays", response_model=EssayOut, status_code=201)
def create_essay(body: EssayCreate, db: Session = Depends(get_db)):
    text = body.text.strip()
    if not text:
        raise HTTPException(422, "Essay text is empty")
    essay = Essay(
        module=body.module,
        task=body.task,
        prompt=body.prompt.strip(),
        text=text,
        word_count=len(text.split()),
    )
    db.add(essay)
    db.commit()
    return essay


@app.get("/essays", response_model=list[EssayOut])
def list_essays(db: Session = Depends(get_db)):
    return db.scalars(select(Essay).order_by(Essay.created_at.desc()).limit(100)).all()


@app.get("/essays/{essay_id}", response_model=EssayOut)
def get_essay(essay_id: uuid.UUID, db: Session = Depends(get_db)):
    essay = db.get(Essay, essay_id)
    if essay is None:
        raise HTTPException(404, "Essay not found")
    return essay
