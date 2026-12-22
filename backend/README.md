# Rakt Milan Backend

This folder contains the first backend foundation for the existing React + TypeScript prototype. It does not yet replace the frontend's sample data or browser-local flows.

## Architecture and purpose

- `app/main.py` creates the FastAPI app, CORS middleware, process liveness endpoint, and versioned API routes.
- `app/core/config.py` loads settings from environment variables and `.env`; the database URL must use SQLAlchemy's `mysql+pymysql` driver.
- `app/db/base.py` defines SQLAlchemy's declarative model base; `app/db/session.py` lazily creates the MySQL engine and request-scoped sessions.
- `app/models/` is reserved for domain tables in a later phase. No donor or patient tables are included yet.
- `app/schemas/` contains typed Pydantic response shapes.
- `app/api/v1/` contains the API version and database connectivity routes. `/health` checks the API process; `/api/v1/health/database` runs `SELECT 1` and returns no connection details.
- `app/services/` is reserved for business rules; `app/auth/` is intentionally only a placeholder until authentication is separately reviewed.
- `migrations/` contains Alembic configuration and an empty baseline revision. The first migration does not create domain tables.
- `tests/` covers the existing endpoints, CORS, and the safe database connectivity response.
- `requirements.txt` supports direct Windows installation; `pyproject.toml` remains the package/development configuration.

## Create a local MySQL database

Start your installed MySQL server from Windows Services or MySQL Workbench. Then open PowerShell and connect as a MySQL administrator:

```powershell
mysql -u root -p
```

Enter the root password when prompted. In the MySQL prompt, create a database and an application account. Replace the password text with a local password of your choice; use the same value in `backend/.env` in the next section.

```sql
CREATE DATABASE IF NOT EXISTS rakt_milan_dev
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'rakt_milan_app'@'127.0.0.1'
  IDENTIFIED BY 'replace-this-local-password';
ALTER USER 'rakt_milan_app'@'127.0.0.1'
  IDENTIFIED BY 'replace-this-local-password';
GRANT ALL PRIVILEGES ON rakt_milan_dev.* TO 'rakt_milan_app'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```

If `mysql` is not recognized, run these SQL statements in MySQL Workbench connected as an administrator. To verify the application account, try `mysql -u rakt_milan_app -p -h 127.0.0.1 rakt_milan_dev`; enter the same password.

## Install and run locally (PowerShell)

From the repository root:

```powershell
Set-Location .\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Set `DATABASE_URL` to the same account and password created above, for example:

```text
mysql+pymysql://rakt_milan_app:replace-this-local-password@127.0.0.1:3306/rakt_milan_dev?charset=utf8mb4
```

The text above is a placeholder, not a password to reuse. If your password contains URL-reserved characters such as `@`, `:`, `/`, `?`, `#`, or `%`, percent-encode those characters in `DATABASE_URL`. Keep `.env` private; it is excluded by `backend/.gitignore`.

Create the virtual environment, install dependencies, apply the baseline migration, and start FastAPI:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; docs are at `http://127.0.0.1:8000/docs`. Verify process health at `/health` and database connectivity at `/api/v1/health/database`. A successful database check returns `{"status":"ok"}`; a failure returns only a generic 503 message, never the DSN or password.

The baseline migration only records the Alembic revision; it creates no donor, patient, or other domain tables. MySQL must already be running and `rakt_milan_dev` must already exist before `alembic upgrade head`.

## Tests

With the virtual environment active and the current directory set to `backend`:

```powershell
pytest
```

Tests for the database check use an in-memory SQLite engine or a simulated failure, so the test suite does not require MySQL.

## Optional Docker MySQL setup

Docker support is retained for people who want a disposable local MySQL server. After copying and editing `.env`, this starts the MySQL and API containers:

```powershell
docker compose up --build
```

The Compose file uses environment variables from `.env`; it contains no passwords. The `api` container overrides the database host to `db` while local PowerShell runs use `127.0.0.1`. The frontend remains independent and is not connected to this API yet. CORS allows the Vite development origins and the current GitHub Pages origin.

## Learning notes

FastAPI maps Python types and Pydantic schemas to validated JSON and OpenAPI documentation. SQLAlchemy uses the `mysql+pymysql` URL to select the database driver; request-scoped sessions are the place future database-backed routes will interact with models. Alembic records schema changes as ordered revisions. The new connectivity check proves that the configured account can execute a harmless query, but it does not reveal credentials or create application tables.
