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

## Free/zero-budget deployment architecture

The intended initial topology is:

- **Vercel:** React/Vite frontend.
- **Render:** Dockerized FastAPI API.
- **Supabase:** PostgreSQL and optional private evidence Storage.
- **Upstash:** Redis for Celery broker/result backend.
- **Local Mac:** Celery/Playwright worker. Free hosted plans should not be assumed to provide always-on workers or enough browser resources.

The API Docker image is for the web process and does not install Chromium. A Mac worker should install Playwright separately:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m playwright install chromium
celery -A app.workers.celery_app.celery_app worker --loglevel=info
```

### Supabase

1. Create a project and copy the PostgreSQL connection pooler URL.
2. Set Render `DATABASE_URL` to that URL. Use `?sslmode=require` if the provider URL does not already include it.
3. Optionally create a private Storage bucket named `bug-evidence`, then set `SUPABASE_URL`, `SUPABASE_STORAGE_KEY`, and `SUPABASE_STORAGE_BUCKET`. The worker uploads screenshots and stores a short-lived signed URL in the investigation. The API itself does not depend on browser automation or local screenshot storage.
4. Database initialization is automatic in FastAPI startup, but schema migrations should be introduced before production data.

Do not put Supabase's storage/service key in Vercel or in frontend code. It belongs only to the Render API or local worker.

### Upstash

Create a Redis database and use `rediss://` URLs in:

- `CELERY_BROKER_URL`
- `CELERY_RESULT_BACKEND`
- optionally `REDIS_URL`

The local Celery worker and Render API must use the same database and credentials.

### Render

The repository includes `render.yaml` and `backend/Dockerfile`. In Render, create a Web Service from this repository and use Docker. Set at least:

- `DATABASE_URL`
- `CELERY_BROKER_URL`
- `CELERY_RESULT_BACKEND`
- `CORS_ORIGINS` to the exact Vercel URL
- optional LLM and Supabase variables

Render should use `/health/live` for liveness and `/health/ready` for dependency readiness. A free web service can sleep; Celery/Playwright work will not continue when its hosting process is unavailable.

### Vercel

Set the Vercel project root to `frontend/`, or import `frontend` as the project. Configure:

```text
VITE_API_BASE_URL=https://your-render-service.onrender.com
```

Set Render `CORS_ORIGINS` to the exact Vercel deployment URL (for example `https://your-app.vercel.app`). For preview deployments, set `CORS_ORIGIN_REGEX=https://.*\\.vercel\\.app` if preview origins should be allowed.

### What remains a deployment limitation

The initial architecture cannot guarantee reliable always-on, resource-intensive browser automation on free Render. Triggering a Celery task is useful, but the local Mac Celery worker must be running and reachable from Upstash. For production workers, move to an always-on paid worker or another worker platform later.

### Local validation

```bash
cd backend
DATABASE_URL=sqlite:///./test.db .venv/bin/pytest

cd ../frontend
npm run build
```
