from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.book import Book
from app.schemas.book import BookCreate, BookUpdate


def get_all(db: Session) -> list[Book]:
    return db.scalars(select(Book)).all()


def get_by_id(db: Session, book_id: int) -> Book | None:
    return db.get(Book, book_id)


def create(db: Session, book_data: BookCreate) -> Book:
    new_book = Book(**book_data.model_dump())
    try:
        db.add(new_book)
        db.commit()
        db.refresh(new_book)
        return new_book
    except Exception:
        db.rollback()
        raise


def update(db: Session, book: Book, book_data: BookUpdate) -> Book:
    try:
        for field, value in book_data.model_dump().items():
            setattr(book, field, value)
        db.commit()
        db.refresh(book)
        return book
    except Exception:
        db.rollback()
        raise


def delete(db: Session, book: Book) -> None:
    try:
        db.delete(book)
        db.commit()
    except Exception:
        db.rollback()
        raise


def search(db: Session, keyword: str) -> list[Book]:
    search_term = f"%{keyword}%"
    statement = select(Book).where(
        or_(
            Book.type.like(search_term),
            Book.name.like(search_term),
            Book.author.like(search_term),
        )
    )
    return db.scalars(statement).all()
