# FastAPI Books API

A small FastAPI application organized using a layered architecture:

- **Router:** HTTP endpoints and HTTP error responses
- **Service:** application/business logic
- **Repository:** SQLAlchemy database operations
- **Model:** database table mapping
- **Schema:** Pydantic request validation and response serialization
- **Database:** SQLAlchemy engine and request-scoped sessions

## Requirements

- Python 3.10+
- pip

## Setup (Windows CMD)

From the project root:

```bat
py -m venv env
call env\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If you already have a virtual environment named `env`, activate it instead of creating another one.

## Setup (macOS/Linux)

```bash
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## API documentation

Open:

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/` | Health/root message |
| GET | `/books` | List all books |
| POST | `/create-book` | Create a book |
| PUT | `/update/{book_id}` | Update a book |
| DELETE | `/delete/{book_id}` | Delete a book |
| GET | `/book/{book_id}` | Get one book |
| GET | `/search/?q=Python` | Search by name, author, or type |

## Example create/update body

```json
{
  "name": "Python Programming",
  "description": "Learn Python programming from basics.",
  "author": "John Smith",
  "price": 599,
  "type": "Programming"
}
```

## Database

SQLite database file `library.db` is created in the project root on first startup.

If you already have a `library.db`, put it in the project root before starting the application. The app reuses the existing `books` table when its schema is compatible.

`Base.metadata.create_all()` creates missing tables; it does not alter existing table columns. Use Alembic migrations if the schema needs to change.

## Notes

- The API paths and the main response messages from the original app are preserved.
- CORS currently allows `http://localhost:5173` for the React Vite frontend. Change this in `app/main.py` if your frontend uses another origin.
- The database session is created per request and closed after the request completes.
