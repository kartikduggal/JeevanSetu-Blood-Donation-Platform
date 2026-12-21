# Rakt Milan Backend

This folder contains the first backend foundation for the existing React + TypeScript prototype. It does not yet replace the frontend's sample data or browser-local flows.

## Architecture and purpose

- `app/main.py` creates the FastAPI app, CORS middleware, liveness endpoint, and versioned API routes.
- `app/core/config.py` reads settings from environment variables and a local `.env` file.
- `app/db/base.py` defines the SQLAlchemy declarative base; `app/db/session.py` lazily builds the PostgreSQL engine and provides request-scoped sessions.
- `app/models/` is the home for domain tables in later phases. No donor or patient tables are included yet.
- `app/schemas/` contains typed Pydantic response shapes.
- `app/api/v1/` composes versioned route modules. Initial routes are `/health` and `/api/v1/version`.
- `app/services/` is reserved for business rules; `app/auth/` is intentionally only a package placeholder until the auth design is reviewed.
- `migrations/` contains Alembic configuration and a no-table baseline revision.
- `tests/` checks the initial endpoints without requiring a running database.

## Install and run locally (PowerShell)

From the repository root:

```powershell
Set-Location .\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
```

The `.env` template is for local development only. Replace its database password placeholder with a local value. Keep `.env` private; it is excluded by `backend/.gitignore`.

Start PostgreSQL with PostGIS using Docker Desktop:

```powershell
docker compose up -d db
```

Apply the initial Alembic baseline and start the API:

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`. OpenAPI docs are at `http://127.0.0.1:8000/docs`. For later database migrations in Compose, run `docker compose exec api alembic upgrade head`.

## Tests

With the virtual environment active and current directory set to `backend`:

```powershell
pytest
```

The smoke tests check process liveness and the version response. They do not need PostgreSQL because the liveness endpoint intentionally reports process status, not database readiness.

## Docker API (optional)

After creating and configuring `backend/.env`, run both API and PostGIS database containers:

```powershell
docker compose up --build
```

The frontend remains independently served by Vite. Browser requests can later target `http://127.0.0.1:8000/api/v1`; CORS allows the Vite development origins and the current GitHub Pages origin. No frontend API client is added in this phase.

## Learning notes

FastAPI maps Python types and Pydantic schemas to validated JSON/OpenAPI documentation. SQLAlchemy sessions will give future endpoints a controlled unit of database work. Alembic records schema changes as ordered revisions. The initial baseline is intentionally empty because domain tables and authorization rules need an explicit design before they are introduced.


