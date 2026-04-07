from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..models import Book
from ..schemas import BookResponse

router = APIRouter(prefix="/books", tags=["Books"])


@router.get("", response_model=list[BookResponse])
def get_books(
    search: Optional[str] = None,
    genre: Optional[str] = None,
    sort: Optional[str] = "created_at",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Book).filter(Book.is_deleted == False)

    if search:
        query = query.filter(
            (Book.title.ilike(f"%{search}%")) | (Book.author.ilike(f"%{search}%"))
        )
    if genre and genre != "All":
        query = query.filter(Book.genre == genre)

    if sort == "rating":
        query = query.order_by(Book.rating_avg.desc())
    elif sort == "title":
        query = query.order_by(Book.title.asc())
    else:
        query = query.order_by(Book.created_at.desc())

    offset = (page - 1) * limit
    books = query.offset(offset).limit(limit).all()
    return books


@router.get("/recommended", response_model=list[BookResponse])
def get_recommended(db: Session = Depends(get_db)):
    books = (
        db.query(Book)
        .filter(Book.is_deleted == False)
        .order_by(Book.rating_avg.desc())
        .limit(8)
        .all()
    )
    return books


@router.get("/{book_id}", response_model=BookResponse)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id, Book.is_deleted == False).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book
