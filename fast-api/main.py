from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Path, Query, Depends
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, ConfigDict, Field

from sqlalchemy import select, or_
from sqlalchemy.orm import Session

from database import Base, engine, get_db
import models
import schemas


# Database initialization
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(lifespan=lifespan)


# CORS configuration
origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request validation schema
class Book(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=3, max_length=50)
    description: str = Field(min_length=5, max_length=500)
    author: str = Field(min_length=3, max_length=50)
    price: int = Field(gt=0, le=100000)
    type: str = Field(min_length=3, max_length=30)


@app.get("/")
async def read_root():
    return {"message": "This is todo app"}


# GET all books
@app.get("/books", response_model=list[schemas.BookResponse])
def get_books(db: Session = Depends(get_db)):
    books = db.scalars(select(models.Book)).all()
    return books


# CREATE a new book
@app.post(
    "/create-book",
    status_code=201,
    response_model=schemas.BookActionResponse
)
def create_book(
    request_data: Book,
    db: Session = Depends(get_db)
):
    new_book = models.Book(
        name=request_data.name,
        description=request_data.description,
        author=request_data.author,
        price=request_data.price,
        type=request_data.type
    )

    db.add(new_book)
    db.commit()
    db.refresh(new_book)

    return {
        "status_code": 201,
        "message": "New book added successfully!",
        "data": new_book
    }


# DELETE a book
@app.delete(
    "/delete/{book_id}",
    response_model=schemas.MessageResponse
)
def delete_book(
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db)
):
    book = db.get(models.Book, book_id)

    if book is None:
        raise HTTPException(
            status_code=404,
            detail="Book not found!"
        )

    db.delete(book)
    db.commit()

    return {
        "status_code": 200,
        "message": "Successfully removed book!"
    }


# UPDATE a book
@app.put(
    "/update/{book_id}",
    response_model=schemas.BookActionResponse
)
def update_book(
    request_data: Book,
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db)
):
    book = db.get(models.Book, book_id)

    if book is None:
        raise HTTPException(
            status_code=404,
            detail="Book not found!"
        )

    book.name = request_data.name
    book.description = request_data.description
    book.author = request_data.author
    book.price = request_data.price
    book.type = request_data.type

    db.commit()
    db.refresh(book)

    return {
        "status_code": 200,
        "message": "Successfully updated book!",
        "data": book
    }


# SEARCH books
@app.get("/search/")
def search(
    q: str = Query(min_length=3),
    db: Session = Depends(get_db)
):
    search_term = f"%{q}%"

    statement = select(models.Book).where(
        or_(
            models.Book.type.like(search_term),
            models.Book.name.like(search_term),
            models.Book.author.like(search_term)
        )
    )

    books = db.scalars(statement).all()

    if books:
        return books

    return {
        "message": f"{q} No results found!",
        "keyword": q
    }


# GET a book by ID
@app.get(
    "/book/{book_id}",
    response_model=schemas.BookResponse
)
def get_book_by_id(
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db)
):
    book = db.get(models.Book, book_id)

    if book is None:
        raise HTTPException(
            status_code=404,
            detail=f"Book with ID {book_id} not found!"
        )

    return book