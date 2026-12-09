from fastapi import APIRouter, Depends, HTTPException, Path, Query
from sqlalchemy.orm import Session

from src.db.database import get_db
from src.schemas.book import (
    BookActionResponse,
    BookCreate,
    BookResponse,
    BookUpdate,
    MessageResponse,
    SearchNotFoundResponse,
)
from src.services import book as book_service

router = APIRouter(tags=["Books"])


@router.get("/books", response_model=list[BookResponse])
def get_books(db: Session = Depends(get_db)):
    return book_service.get_books_service(db)


@router.post(
    "/create-book",
    status_code=201,
    response_model=BookActionResponse,
)
def create_book(
    request_data: BookCreate,
    db: Session = Depends(get_db),
):
    book = book_service.create_book_service(db, request_data)
    return {
        "status_code": 201,
        "message": "New book added successfully!",
        "data": book,
    }


@router.delete("/delete/{book_id}", response_model=MessageResponse)
def delete_book(
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db),
):
    deleted = book_service.delete_book_service(db, book_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Book not found!")

    return {
        "status_code": 200,
        "message": "Successfully removed book!",
    }


@router.put(
    "/update/{book_id}",
    response_model=BookActionResponse,
)
def update_book(
    request_data: BookUpdate,
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db),
):
    book = book_service.update_book_service(db, book_id, request_data)
    if book is None:
        raise HTTPException(status_code=404, detail="Book not found!")

    return {
        "status_code": 200,
        "message": "Successfully updated book!",
        "data": book,
    }


@router.get(
    "/search/",
    response_model=list[BookResponse] | SearchNotFoundResponse,
)
def search_books(
    q: str = Query(min_length=3),
    db: Session = Depends(get_db),
):
    books = book_service.search_books_service(db, q)
    if books:
        return books

    return {
        "message": f"{q} No results found!",
        "keyword": q,
    }


@router.get("/book/{book_id}", response_model=BookResponse)
def get_book_by_id(
    book_id: int = Path(gt=0),
    db: Session = Depends(get_db),
):
    book = book_service.get_book_by_id_service(db, book_id)
    if book is None:
        raise HTTPException(
            status_code=404,
            detail=f"Book with ID {book_id} not found!",
        )
    return book
