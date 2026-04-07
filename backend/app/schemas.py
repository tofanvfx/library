from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List


# ==================== Auth ====================

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: str = "student"
    user_ref_id: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    user_ref_id: Optional[str] = None
    is_active: bool
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==================== Books ====================

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    genre: Optional[str] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    total_copies: int = 1
    pages: Optional[int] = None
    rating_avg: Optional[float] = 0.0
    rating_count: Optional[int] = 0
    review_count: Optional[int] = 0


class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    genre: Optional[str] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    total_copies: Optional[int] = None
    pages: Optional[int] = None


class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    isbn: Optional[str] = None
    genre: Optional[str] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    total_copies: int
    available_copies: int
    pages: Optional[int] = None
    rating_avg: float
    rating_count: int
    review_count: int
    is_deleted: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== Book Requests ====================

class BookRequestCreate(BaseModel):
    book_id: int


class AdminNoteUpdate(BaseModel):
    admin_note: Optional[str] = None


class BookRequestResponse(BaseModel):
    id: int
    user_id: int
    book_id: int
    status: str
    requested_at: datetime
    approved_at: Optional[datetime] = None
    due_date: Optional[datetime] = None
    returned_at: Optional[datetime] = None
    admin_note: Optional[str] = None
    user: Optional[UserResponse] = None
    book: Optional[BookResponse] = None

    class Config:
        from_attributes = True


# ==================== Notifications ====================

class NotificationResponse(BaseModel):
    id: int
    recipient_id: int
    type: str
    message: str
    is_read: bool
    request_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== Dashboard ====================

class DashboardStats(BaseModel):
    total_books: int
    total_users: int
    active_requests: int
    books_issued: int
