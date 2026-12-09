from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.db.database import Base, engine
# from src.models.book import Book  # noqa: F401 - registers model metadata
from src.routers import book


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Books API",
    description="Books CRUD API using FastAPI and SQLAlchemy layered architecture.",
    version="1.0.0",
    lifespan=lifespan,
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
