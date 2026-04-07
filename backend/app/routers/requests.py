from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional

from ..database import get_db
from ..models import BookRequest, Book, Notification, User
from ..schemas import BookRequestCreate, BookRequestResponse, AdminNoteUpdate
from ..auth import require_auth, require_admin

router = APIRouter(prefix="/requests", tags=["Book Requests"])


# ==================== User endpoints ====================

@router.post("", response_model=BookRequestResponse, status_code=201)
def create_request(
    data: BookRequestCreate,
    user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    book = db.query(Book).filter(Book.id == data.book_id, Book.is_deleted == False).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.available_copies < 1:
        raise HTTPException(status_code=400, detail="No copies available")

    # Check for duplicate active request
    existing = (
        db.query(BookRequest)
        .filter(
            BookRequest.user_id == user.id,
            BookRequest.book_id == data.book_id,
            BookRequest.status.in_(["pending", "approved"]),
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=400, detail="You already have an active request for this book"
        )

    request = BookRequest(user_id=user.id, book_id=data.book_id)
    db.add(request)

    # Notify admins
    admins = db.query(User).filter(User.role == "admin").all()
    for admin in admins:
        notif = Notification(
            recipient_id=admin.id,
            type="new_request",
            message=f"{user.full_name} requested '{book.title}'",
        )
        db.add(notif)

    db.commit()
    db.refresh(request)
    return request


@router.get("/my", response_model=list[BookRequestResponse])
def get_my_requests(
    status: Optional[str] = None,
    user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    query = (
        db.query(BookRequest)
        .options(joinedload(BookRequest.book))
        .filter(BookRequest.user_id == user.id)
    )
    if status:
        query = query.filter(BookRequest.status == status)
    requests = query.order_by(BookRequest.requested_at.desc()).all()
    return requests


@router.put("/{request_id}/cancel", response_model=BookRequestResponse)
def cancel_request(
    request_id: int,
    user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    req = (
        db.query(BookRequest)
        .filter(BookRequest.id == request_id, BookRequest.user_id == user.id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be cancelled")

    db.delete(req)
    db.commit()
    return req


@router.put("/{request_id}/return", response_model=BookRequestResponse)
def return_book(
    request_id: int,
    user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    req = (
        db.query(BookRequest)
        .filter(BookRequest.id == request_id, BookRequest.user_id == user.id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != "approved":
        raise HTTPException(status_code=400, detail="Only issued books can be returned")

    req.status = "returned"
    req.returned_at = datetime.utcnow()

    book = db.query(Book).filter(Book.id == req.book_id).first()
    if book:
        book.available_copies += 1

    # Notify admins
    admins = db.query(User).filter(User.role == "admin").all()
    for admin in admins:
        notif = Notification(
            recipient_id=admin.id,
            type="book_returned",
            message=f"{user.full_name} returned '{book.title}'",
            request_id=req.id,
        )
        db.add(notif)

    db.commit()
    db.refresh(req)
    return req


# ==================== Admin endpoints ====================

@router.get("/admin", response_model=list[BookRequestResponse])
def get_all_requests(
    status: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = (
        db.query(BookRequest)
        .options(joinedload(BookRequest.user), joinedload(BookRequest.book))
    )
    if status:
        query = query.filter(BookRequest.status == status)
    requests = query.order_by(BookRequest.requested_at.desc()).all()
    return requests


@router.put("/{request_id}/approve", response_model=BookRequestResponse)
def approve_request(
    request_id: int,
    body: AdminNoteUpdate = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    req = db.query(BookRequest).filter(BookRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be approved")

    book = db.query(Book).filter(Book.id == req.book_id).first()
    if not book or book.available_copies < 1:
        raise HTTPException(status_code=400, detail="No copies available to approve")

    req.status = "approved"
    req.approved_at = datetime.utcnow()
    req.due_date = datetime.utcnow() + timedelta(days=14)
    if body and body.admin_note:
        req.admin_note = body.admin_note
    book.available_copies -= 1

    # Notify user
    notif = Notification(
        recipient_id=req.user_id,
        type="request_approved",
        message=f"Your request for '{book.title}' has been approved! Due: {req.due_date.strftime('%b %d, %Y')}",
        request_id=req.id,
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return req


@router.put("/{request_id}/reject", response_model=BookRequestResponse)
def reject_request(
    request_id: int,
    body: AdminNoteUpdate = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    req = db.query(BookRequest).filter(BookRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be rejected")

    req.status = "rejected"
    if body and body.admin_note:
        req.admin_note = body.admin_note

    book = db.query(Book).filter(Book.id == req.book_id).first()

    # Notify user
    notif = Notification(
        recipient_id=req.user_id,
        type="request_rejected",
        message=f"Your request for '{book.title}' has been rejected.",
        request_id=req.id,
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return req
