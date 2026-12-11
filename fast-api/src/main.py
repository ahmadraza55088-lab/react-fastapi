from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import book

# Database schema is managed by Alembic: run `uv run alembic upgrade head`.

app = FastAPI(
    title="Books API",
    description="Books CRUD API using FastAPI and SQLAlchemy layered architecture.",
    version="1.0.0",
)

origins = ["http://localhost:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(book.router)


@app.get("/")
def read_root():
    return {"message": "This is books app"}
