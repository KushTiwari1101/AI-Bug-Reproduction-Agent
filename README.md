# AI Bug Reproduction Agent

An end-to-end development project for submitting bug reports, investigating URLs with browser automation, storing evidence, and requesting AI-assisted analysis.

## Architecture

- React + Vite + Tailwind frontend
- FastAPI REST backend
- PostgreSQL persistence (SQLAlchemy)
- Redis/Celery background execution
- Playwright browser capture
- OpenAI-compatible LLM API

The API remains usable without PostgreSQL only by using the development SQLite fallback in `app/core/database.py`. Production should set `DATABASE_URL` to PostgreSQL.

## Folder structure

```text
frontend/src/
  api/ components/ pages/ types/
backend/app/
  api/routes/ core/ models/ schemas/ services/ workers/
storage/screenshots/
```

## Setup

Copy the environment template:

```bash
cp .env.example .env
```

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m playwright install chromium
uvicorn app.main:app --reload --port 8000
```

Run Celery separately:

```bash
cd backend
celery -A app.workers.celery_app.celery_app worker --loglevel=info
```

### PostgreSQL

Set `DATABASE_URL`, for example:

`postgresql+psycopg://bugagent:bugagent@localhost:5432/bugagent`

The application falls back to `repository.db` for local development when PostgreSQL cannot be reached. Redis and Celery must be running for real background execution.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
source .venv/bin/activate
pytest
```

The test suite uses SQLite and does not require PostgreSQL or Redis.
