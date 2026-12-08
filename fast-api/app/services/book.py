from sqlalchemy.orm import Session

from app.repositories import book as book_repository
from app.schemas.book import BookCreate, BookUpdate


def get_books_service(db: Session):
    return book_repository.get_all(db)


def get_book_by_id_service(db: Session, book_id: int):
    return book_repository.get_by_id(db, book_id)


def create_book_service(db: Session, book_data: BookCreate):
    return book_repository.create(db, book_data)


def update_book_service(db: Session, book_id: int, book_data: BookUpdate):
    book = book_repository.get_by_id(db, book_id)
    if book is None:
        return None
    return book_repository.update(db, book, book_data)


def delete_book_service(db: Session, book_id: int) -> bool:
    book = book_repository.get_by_id(db, book_id)
    if book is None:
        return False
    book_repository.delete(db, book)
    return True


def search_books_service(db: Session, keyword: str):
    return book_repository.search(db, keyword)
