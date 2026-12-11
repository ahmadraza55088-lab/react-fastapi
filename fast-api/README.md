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
│   ├── src/
│   ├── migrations/    # Alembic migration scripts
│   ├── alembic.ini
│   ├── pyproject.toml
│   ├── uv.lock
│   └── library.db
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

## API Documentation

Open:

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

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

## Example Create/Update Body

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

SQLite database file `library.db` is stored in the `fast-api/` directory.

If you already have a `library.db`, put it in the `fast-api/` directory before starting the application.

Database schema changes are managed through **Alembic migrations**. The application does not automatically create or modify tables at startup.

For a new or empty database, run:

```bash
uv run alembic upgrade head
```

This creates the database tables by applying all available migrations.

## Database Migrations with Alembic

Alembic manages database schema changes over time.

Whenever you modify a SQLAlchemy model, you should generate a migration and apply it to the database.

All commands in this section must be executed from the backend project directory:

```text
react-fastapi/fast-api/
```

### 1. Install Alembic

If Alembic is not already installed:

```bash
uv add alembic
```

Verify the installation:

```bash
uv run alembic --version
```

### 2. Create a New Migration

First, modify your SQLAlchemy model.

For example, suppose you want to add a `published_year` column to the `Book` model.

After updating the model, generate a migration:

```bash
uv run alembic revision --autogenerate -m "add published year to books"
```

Alembic compares your SQLAlchemy model metadata with the current database schema and generates a migration file.

Migration files are stored in:

```text
migrations/
└── versions/
    └── <revision_id>_add_published_year_to_books.py
```

**Important:** Always inspect the generated migration before applying it. Autogenerate is not perfect and may require manual corrections.

### 3. Apply Migrations

To apply all pending migrations:

```bash
uv run alembic upgrade head
```

To apply only the next migration:

```bash
uv run alembic upgrade +1
```

To upgrade to a particular revision:

```bash
uv run alembic upgrade <revision_id>
```

Example:

```bash
uv run alembic upgrade 2db56fdb3fc0
```

### 4. Rollback the Last Migration

To reverse the most recently applied migration:

```bash
uv run alembic downgrade -1
```

This executes the `downgrade()` function of the current migration and moves the database back to its parent revision.

To apply the migration again:

```bash
uv run alembic upgrade head
```

### 5. Rollback to a Specific Migration

Every migration has two important identifiers:

```python
revision = "2db56fdb3fc0"
down_revision = "5347ca5a3d43"
```

- `revision`: identifies the current migration.
- `down_revision`: identifies its parent migration.

To reverse a particular migration and all migrations after it, downgrade to the revision immediately before it.

Example migration history:

```text
5347ca5a3d43  -> Initial books table
2db56fdb3fc0  -> Add published year
a71c93d84f20  -> Add another column
```

To reverse both the `Add another column` and `Add published year` migrations:

```bash
uv run alembic downgrade 5347ca5a3d43
```

The database will now be at revision `5347ca5a3d43`.

**Important:** Alembic downgrade moves the database to a target revision. It does not selectively reverse an earlier migration while retaining later migrations. To reverse an older migration, you generally need to downgrade to its parent, then recreate/reapply the desired later schema changes through new migrations.

### 6. Rollback All Migrations

To reverse all migrations and return the database to its initial state:

```bash
uv run alembic downgrade base
```

**Warning:** This can remove tables and data. Always back up your database before performing this operation.

### 7. View Migration History

To view all migration revisions:

```bash
uv run alembic history
```

To view detailed history:

```bash
uv run alembic history --verbose
```

To check the currently applied revision:

```bash
uv run alembic current
```

To inspect a particular revision:

```bash
uv run alembic show <revision_id>
```

### 8. Check for Model Changes

After modifying SQLAlchemy models, you can check whether a new migration is required:

```bash
uv run alembic check
```

If there are model/schema differences, generate a migration:

```bash
uv run alembic revision --autogenerate -m "describe your changes"
```

Then apply it:

```bash
uv run alembic upgrade head
```

### 9. Migration Workflow Summary

Follow this workflow whenever you change your database models:

```text
1. Modify SQLAlchemy model
          |
          v
2. Generate migration
   alembic revision --autogenerate -m "message"
          |
          v
3. Review generated migration
          |
          v
4. Apply migration
   alembic upgrade head
          |
          v
5. Verify database
   alembic current
   alembic check
```

### 10. Important Alembic Concepts

| Concept       | Description                                                    |
| ------------- | -------------------------------------------------------------- |
| Revision      | Unique identifier for a migration                              |
| Down Revision | Parent migration identifier                                    |
| Upgrade       | Applies schema changes                                         |
| Downgrade     | Reverses schema changes                                        |
| Autogenerate  | Detects differences between models and database                |
| Head          | Latest migration revision                                      |
| Base          | Initial state before any migrations                            |
| Stamp         | Updates Alembic revision tracking without executing migrations |

### 11. Existing Database and Stamp

If you already have a database with tables created outside Alembic, you must not blindly run the initial migration against it.

For an existing database whose schema exactly matches the initial migration, you can mark that migration as already applied:

```bash
uv run alembic stamp head
```

**Important:** `stamp` does not create, modify, or validate tables. It only updates Alembic's version tracking. Verify that the existing database schema matches the migration before using it.

For a fresh database, use:

```bash
uv run alembic upgrade head
```

Do not use `stamp` as a replacement for applying migrations to a fresh database.

### 12. SQLite Migration Note

SQLite has limitations when altering existing table structures.

This project uses Alembic batch operations (`render_as_batch=True`) to support schema changes such as adding or dropping columns.

Always review generated migration scripts, especially when modifying:

- Column types
- Nullable constraints
- Foreign keys
- Indexes
- Unique constraints

Back up important SQLite databases before applying migrations.

## Notes

- The API paths and the main response messages from the original app are preserved.
- CORS currently allows `http://localhost:5173` for the React Vite frontend. Change this in `fast-api/src/main.py` if your frontend uses another origin.
- The database session is created per request and closed after the request completes.
- Alembic is responsible for database schema changes.
- Never modify the database schema manually when an Alembic migration should be used.
- Commit migration files along with the corresponding model changes so other developers can apply the same schema updates.
