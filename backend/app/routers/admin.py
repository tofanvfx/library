from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Book, User, BookRequest
from ..schemas import (
    BookCreate, BookUpdate, BookResponse,
    UserResponse, DashboardStats, BookRequestResponse,
)
from ..auth import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


# ==================== Dashboard ====================

@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_books = db.query(Book).filter(Book.is_deleted == False).count()
    total_users = db.query(User).filter(User.role != "admin").count()
    active_requests = (
        db.query(BookRequest).filter(BookRequest.status == "pending").count()
    )
    books_issued = (
        db.query(BookRequest).filter(BookRequest.status == "approved").count()
    )
    return DashboardStats(
        total_books=total_books,
        total_users=total_users,
        active_requests=active_requests,
        books_issued=books_issued,
    )


# ==================== Books CRUD ====================

@router.post("/books", response_model=BookResponse, status_code=201)
def create_book(
    data: BookCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    book = Book(
        title=data.title,
        author=data.author,
        isbn=data.isbn,
        genre=data.genre,
        description=data.description,
        cover_url=data.cover_url,
        total_copies=data.total_copies,
        available_copies=data.total_copies,
        pages=data.pages,
        rating_avg=data.rating_avg or 0.0,
        rating_count=data.rating_count or 0,
        review_count=data.review_count or 0,
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


@router.put("/books/{book_id}", response_model=BookResponse)
def update_book(
    book_id: int,
    data: BookUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    update_data = data.model_dump(exclude_unset=True)
    if "total_copies" in update_data:
        diff = update_data["total_copies"] - book.total_copies
        book.available_copies = max(0, book.available_copies + diff)

    for key, value in update_data.items():
        setattr(book, key, value)

    db.commit()
    db.refresh(book)
    return book


@router.delete("/books/{book_id}")
def delete_book(
    book_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    book.is_deleted = True
    db.commit()
    return {"message": "Book deleted"}


# ==================== Users Management ====================

@router.get("/users", response_model=list[UserResponse])
def get_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.role == "admin":
        raise HTTPException(status_code=400, detail="Cannot deactivate admin accounts")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}
