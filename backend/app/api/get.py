from fastapi import APIRouter
from app.core.database import random_entry
from app.schemas.schemas import WordCreate

router = APIRouter()

@router.get("/get_words", response_model=WordCreate)
def get_words(exclude: str | None = None):
    return random_entry("words", exclude)


