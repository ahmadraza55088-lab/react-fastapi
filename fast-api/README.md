# FastAPI Books API

A small FastAPI application organized using a layered architecture:

- **Router:** HTTP endpoints and HTTP error responses
- **Service:** application/business logic
- **Repository:** SQLAlchemy database operations
- **Model:** database table mapping
- **Schema:** Pydantic request validation and response serialization
- **Database:** SQLAlchemy engine and request-scoped sessions

## Project Structure

```text
react-fastapi/
├── fast-api/          # FastAPI backend (uv + Python)
│   └── src/
├── react-app/         # React frontend (Vite)
├── start.bat          # One-click script to launch both servers
└── README.md
```

## Requirements

- Python 3.11+
- [uv](https://astral.sh) (Python package and project manager)
- Node.js & npm (for the React frontend)
- Windows Terminal (`wt.exe`) if using `start.bat`

## Quick Start (Both Servers via `start.bat`)

To launch both the **FastAPI backend** and **React frontend** simultaneously in Windows Terminal tabs, double-click `start.bat` in the workspace root (`react-fastapi/start.bat`) or run it from CMD:

```bat
start.bat
```

_(Note: Make sure you have run `uv sync` inside `fast-api/` and `npm install` inside `react-app/` at least once before running `start.bat`.)_

## Manual Backend Setup & Running (Windows, macOS, Linux)

`uv` automatically creates the virtual environment, installs dependencies from `pyproject.toml`, and runs the server.

From the backend directory (`react-fastapi/fast-api`):

```bash
uv sync
uv run uvicorn main:app --app-dir src --reload
```

_(Optional)_ If you want to activate the virtual environment manually:

- **Windows (CMD):** `.venv\Scripts\activate`
- **macOS/Linux:** `source .venv/bin/activate`

## API documentation

Open:

- Swagger UI: http://127.0.0
- ReDoc: http://127.0.0

## Endpoints

| Method | URL                 | Purpose                         |
| ------ | ------------------- | ------------------------------- |
| GET    | `/`                 | Health/root message             |
| GET    | `/books`            | List all books                  |
| POST   | `/create-book`      | Create a book                   |
| PUT    | `/update/{book_id}` | Update a book                   |
| DELETE | `/delete/{book_id}` | Delete a book                   |
| GET    | `/book/{book_id}`   | Get one book                    |
| GET    | `/search/?q=Python` | Search by name, author, or type |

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

SQLite database file `library.db` is created in `fast-api/` on first startup.

If you already have a `library.db`, put it in the `fast-api/` directory before starting the application. The app reuses the existing `books` table when its schema is compatible.

`Base.metadata.create_all()` creates missing tables; it does not alter existing table columns. Use Alembic migrations if the schema needs to change.

## Notes

- The API paths and the main response messages from the original app are preserved.
- CORS currently allows `http://localhost:5173` for the React Vite frontend. Change this in `fast-api/src/main.py` if your frontend uses another origin.
- The database session is created per request and closed after the request completes.
