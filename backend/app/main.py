from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import auth, books, requests, notifications, admin

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BookBase API",
    description="Library Management System API",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(auth.router)
app.include_router(books.router)
app.include_router(requests.router)
app.include_router(notifications.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "BookBase API is running", "docs": "/docs"}
