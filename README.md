# BookBase — Library Management System

A full-stack Library Management System built with **React 18 + FastAPI + SQLite/PostgreSQL**.

![BookBase](https://img.shields.io/badge/BookBase-Library_Management-1E88E5?style=for-the-badge)

## 🚀 Tech Stack

### Frontend
- **React 18** + Vite
- **React Router v6** — routing
- **TailwindCSS v3** — styling
- **Zustand** — state management
- **Axios** — HTTP client
- **Recharts** — charts (admin dashboard)
- **Lucide React** — icons
- **React Hot Toast** — notifications

### Backend
- **FastAPI** — REST API
- **SQLAlchemy** — ORM
- **Pydantic v2** — validation
- **python-jose** — JWT authentication
- **passlib + bcrypt** — password hashing
- **SQLite** (default) / **PostgreSQL** (configurable)

## 📁 Project Structure

```
library/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app
│   │   ├── config.py         # Settings
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── models.py         # ORM models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── auth.py           # JWT + password utilities
│   │   ├── seed.py           # Database seeder
│   │   └── routers/          # API endpoints
│   ├── requirements.txt
│   └── .env
│
└── frontend/
    └── src/
        ├── api/              # Axios client
        ├── stores/           # Zustand stores
        ├── components/       # UI components
        └── pages/            # Route pages
```

## 🛠️ Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file (edit as needed)
# DATABASE_URL=sqlite:///./library.db
# SECRET_KEY=your-secret-key
# ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Seed the database
python -m app.seed

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend on `http://localhost:8000`.

## 👤 Demo Accounts

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@bookbase.com     | admin123    |
| Student | rahul@student.com      | student123  |
| Student | priya@student.com      | student123  |

## 📘 Features

### Public
- Browse and search books
- Filter by genre (Sci-Fi, Fantasy, Drama, Business, Education)
- View book details in right panel
- Skeleton loading states

### Authenticated Users
- Request books
- View request history (Pending / Issued / Returned)
- Cancel pending requests
- Return issued books
- Real-time notifications

### Admin
- Dashboard with metrics and charts
- Manage books (add, edit, delete)
- Manage users (view, activate/deactivate)
- View and manage all requests (approve/reject)
- Notification bell with inline approve/reject buttons

## 🔌 API Endpoints

### Authentication
| Method | Endpoint          | Description     |
|--------|-------------------|-----------------|
| POST   | `/auth/register`  | Register user   |
| POST   | `/auth/login`     | Login           |

### Books (Public)
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/books`              | List/search books    |
| GET    | `/books/recommended`  | Top rated books      |
| GET    | `/books/{id}`         | Get book details     |

### Requests (Auth Required)
| Method | Endpoint                     | Description         |
|--------|------------------------------|---------------------|
| POST   | `/requests`                  | Request a book      |
| GET    | `/requests/my`               | My requests         |
| PUT    | `/requests/{id}/cancel`      | Cancel request      |
| PUT    | `/requests/{id}/return`      | Return book         |

### Admin
| Method | Endpoint                          | Description        |
|--------|-----------------------------------|--------------------|
| GET    | `/admin/dashboard`                | Dashboard stats    |
| POST   | `/admin/books`                    | Add book           |
| PUT    | `/admin/books/{id}`               | Update book        |
| DELETE | `/admin/books/{id}`               | Soft delete book   |
| GET    | `/admin/users`                    | List users         |
| PUT    | `/admin/users/{id}/toggle-active` | Toggle user status |
| GET    | `/requests/admin`                 | All requests       |
| PUT    | `/requests/{id}/approve`          | Approve request    |
| PUT    | `/requests/{id}/reject`           | Reject request     |

### Notifications
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| GET    | `/notifications`      | Get all         |
| PUT    | `/notifications/read` | Mark all read   |

## 📊 Database Schema

### Users
`id, full_name, email, password_hash, role, user_ref_id, is_active, avatar_url, created_at`

### Books
`id, title, author, isbn, genre, description, cover_url, total_copies, available_copies, pages, rating_avg, rating_count, review_count, is_deleted, created_at`

### Book Requests
`id, user_id (FK), book_id (FK), status, requested_at, approved_at, due_date, returned_at, admin_note`

### Notifications
`id, recipient_id (FK), type, message, is_read, request_id (FK), created_at`

## 🔄 Core Request Flow

1. Guest browses Discover → clicks book → right panel updates
2. Clicks "Login to Request" → /login → back to same book
3. Clicks "Request This Book" → POST /requests
4. Backend validates: no duplicate, copies > 0, account active
5. Status = pending; notification created for admin
6. Admin bell badge increments
7. Admin opens dropdown → clicks Approve
8. Status = approved; available_copies -1; due_date = today + 14 days
9. User sees book in My Requests → Issued tab
10. User clicks Return → PUT /requests/{id}/return
11. Status = returned; available_copies +1

## 📝 License

This project is for educational purposes.
