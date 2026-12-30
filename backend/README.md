# Rakt Milan Backend

This folder contains the first backend foundation for the existing React + TypeScript prototype. The blood request flow uses it when the site runs in live mode; other pages still use sample data.

## Architecture and purpose

- `app/main.py` creates the FastAPI app, CORS middleware, process liveness endpoint, and versioned API routes.
- `app/core/config.py` loads settings from environment variables and `.env`; the database URL must use SQLAlchemy's `mysql+pymysql` driver.
- `app/db/base.py` defines SQLAlchemy's declarative model base; `app/db/session.py` lazily creates the MySQL engine and request-scoped sessions.
- `app/models/` contains the blood request and stage history tables. There are no donor tables yet.
- `app/schemas/` contains typed Pydantic response shapes.
- `app/api/v1/` contains the API version and database connectivity routes. `/health` checks the API process; `/api/v1/health/database` runs `SELECT 1` and returns no connection details.
- `app/services/` contains the request rules, such as confirming before donors are contacted; `app/auth/` contains the shared staff code used until accounts are added.
- `migrations/` contains Alembic configuration, an empty baseline revision, and the blood request tables.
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

MySQL must already be running and `rakt_milan_dev` must already exist before `alembic upgrade head`.

## Run the live demo

The live flow is: a family posts a request, the blood centre confirms it and moves it forward, and the family's page updates by itself.

1. In `.env`, set `STAFF_ACCESS_CODE` to a code of your choice. The blood centre desk stays closed until it is set.
2. Run `alembic upgrade head` to create the `blood_requests` and `request_events` tables, then start the API with `uvicorn app.main:app`.
3. In a second terminal, from the repository root, run `npm ci` once and then `npm run dev:live`.
4. Open `http://localhost:5173/centre-desk` on the laptop. On a phone on the same Wi-Fi or hotspot, open the `Network` address that Vite prints, followed by `/request-blood`.

Windows may ask to allow Node.js through the firewall; allow private networks. Anyone on that network can open the site, so use a hotspot you control and enter made-up details only.

`npm run dev` and the GitHub Pages site do not use the API. They keep the browser-only demo.

The shared access code is for the prototype. Before real use the project still needs staff accounts, rate limits, HTTPS and a data retention rule.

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

The Compose file uses environment variables from `.env`; it contains no passwords. The `api` container overrides the database host to `db` while local PowerShell runs use `127.0.0.1`. CORS allows the Vite development origins and the current GitHub Pages origin.

## Learning notes

FastAPI maps Python types and Pydantic schemas to validated JSON and OpenAPI documentation. SQLAlchemy uses the `mysql+pymysql` URL to select the database driver; request-scoped sessions are the place future database-backed routes will interact with models. Alembic records schema changes as ordered revisions. The new connectivity check proves that the configured account can execute a harmless query, but it does not reveal credentials.
