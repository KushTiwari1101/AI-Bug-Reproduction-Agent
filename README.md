# AI Bug Reproduction Agent

A small full-stack app for submitting a bug (description + page URL), investigating it in a real browser, and keeping the history of that work.

The browser steps and the AI calls run in the background so the dashboard stays responsive.

## Architecture

```text
Browser (React + Vite)
        |  REST (JSON)
        v
FastAPI  ----> PostgreSQL   bug reports, investigations, analyses, test runs
   |  enqueue
   v
Redis  <----> Celery worker
                 |-- Playwright   open the URL, screenshot, collect errors
                 |-- LLM API      suggest causes from the report + evidence
                 '-- test writer  save a basic automated test case
```

1. Someone submits a bug report from the dashboard.
2. The API stores the report and queues an investigation.
3. A Celery worker opens the URL with Playwright, saves screenshots and error logs, and asks the LLM for likely causes.
4. The worker stores a basic test case generated from that investigation.
5. The dashboard reads history back through the API. Nothing on the page talks to Playwright, Redis, or the LLM directly.

### Data we will store

| Record | What it holds |
| --- | --- |
| Bug report | Description, URL, status, when it was submitted |
| Investigation | One attempt to reproduce a report: queued, running, completed, or failed |
| Artifact | A screenshot file or a captured error log for that attempt |
| Analysis | The model's suggested causes for that attempt |
| Test case | Generated test source tied to a report |
| Test run | One execution of a test case and its result |

Screenshots live on disk under `storage/screenshots/`. The database stores the file path and the text logs.

## Folder structure

```text
.
├── README.md
├── .env.example
├── .gitignore
├── storage/screenshots/     captured images (not committed)
├── backend/
│   ├── app/
│   │   ├── main.py          FastAPI app
│   │   ├── api/routes/      HTTP endpoints, grouped by feature
│   │   ├── core/            settings and, later, database setup
│   │   ├── models/          database tables
│   │   ├── schemas/         request and response shapes
│   │   ├── services/        investigation, AI, and test-generation logic
│   │   └── workers/         Celery app and background tasks
│   └── tests/
└── frontend/
    └── src/
        ├── api/             functions that call the backend
        ├── components/
        ├── pages/           dashboard, submit form, history
        ├── hooks/
        └── types/
```

`backend/alembic/` will be added with the database module. Database migrations do not belong in the request handlers.

## Build order

Each module is implemented and run on its own. A feature is only described as working after a test has exercised it.

| Module | Status |
| --- | --- |
| 1. Layout, config, health endpoint | Done. `pytest` and a live `GET /health` both return ok |
| 2. PostgreSQL models and connectivity | Not started |
| 3. Submit a bug report | Not started |
| 4. Redis, Celery, and investigation history | Not started |
| 5. Playwright capture (screenshot + errors) | Not started |
| 6. LLM analysis | Not started |
| 7. Generated test cases and test runs | Not started |
| 8. React dashboard wired to the API | Not started |

## Run what exists today

Requirements: Python 3.11+.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health check (no database required yet):

```bash
curl http://localhost:8000/health
```

Tests:

```bash
cd backend
source .venv/bin/activate
pytest
```

PostgreSQL, Redis, Celery, Playwright, and the frontend are not runnable yet. Their install steps will be added in the module that introduces them.
