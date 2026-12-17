<<<<<<< HEAD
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
=======
# 🐛 AI Bug Reproduction Agent

### AI-Powered Automated Bug Investigation, Reproduction & Debugging

An intelligent web application that automatically investigates software bug reports, attempts to reproduce bugs using browser automation, captures debugging evidence, and uses AI to analyze potential causes.

---

## 📌 Overview

Developers often spend significant time understanding bug reports, identifying the steps to reproduce an issue, and collecting debugging information.

The **AI Bug Reproduction Agent** aims to simplify this process by combining Artificial Intelligence, browser automation, and automated testing.

Users can submit a bug report along with a website URL and description. The system will attempt to reproduce the reported issue, capture screenshots and browser logs, and generate an AI-assisted analysis.

## 🎯 Problem Statement

Traditional bug investigation often requires developers to:

- Manually understand bug reports.
- Reproduce issues step by step.
- Inspect browser console errors.
- Capture screenshots and debugging evidence.
- Write test cases to verify problems.

These tasks can be repetitive and time-consuming.

## 💡 Proposed Solution

We propose an AI-powered agent that automates important parts of the bug investigation workflow.

The system will:

1. Accept bug reports from users.
2. Analyze the reported issue using an LLM API.
3. Launch a browser using Playwright.
4. Attempt to reproduce the reported behavior.
5. Capture screenshots, console errors, and network information.
6. Generate suggested automated test cases.
7. Store investigation results and execution history.

## ✨ Planned Features

- **Bug Report Submission:** Submit website URLs, bug descriptions, and expected behavior.
- **AI-Based Bug Analysis:** Analyze reports and identify possible causes.
- **Browser Automation:** Automatically interact with websites using Playwright.
- **Automated Bug Reproduction:** Attempt to recreate reported issues.
- **Screenshot Capture:** Save visual evidence of browser behavior.
- **Error Logging:** Collect browser console errors and relevant logs.
- **Test Case Generation:** Generate automated test suggestions.
- **Execution History:** Maintain records of previous investigations.
- **Dashboard:** View bug reports, investigation status, and results.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Tailwind CSS | UI styling |
| Python | Backend development |
| FastAPI | REST API development |
| PostgreSQL | Database management |
| Redis | Caching and message broker |
| Celery | Background task processing |
| Playwright | Browser automation |
| LLM API | AI-powered bug analysis |
| Git & GitHub | Version control and collaboration |

## 🏗️ System Architecture

```text
              USER
                |
                v
       REACT FRONTEND
                |
                v
         FASTAPI BACKEND
                |
        +-------+-------+
        |       |       |
        v       v       v
    PostgreSQL Redis  LLM API
                |
                v
             Celery
                |
                v
          PLAYWRIGHT
                |
                v
       BROWSER AUTOMATION
                |
        +-------+-------+
        |       |       |
        v       v       v
    Screenshots Logs  Test Results
                |
                v
         DATABASE STORAGE
                |
                v
        RESULTS DASHBOARD
```

## 📂 Planned Project Structure

```text
AI-Bug-Reproduction-Agent/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   ├── automation/
│   │   ├── ai/
│   │   ├── tasks/
│   │   └── main.py
│   └── requirements.txt
│
├── evidence/
│
├── generated_tests/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

*The structure will evolve as development progresses.*

## ⚙️ Installation & Setup

### Prerequisites

Install the following before running the application:

- Python 3.10+
- Node.js and npm
- PostgreSQL
- Redis
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AI-Bug-Reproduction-Agent.git

cd AI-Bug-Reproduction-Agent
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv

source venv/bin/activate

pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend

npm install
```

### 4. Environment Configuration

Create a `.env` file using `.env.example` and configure the required database, Redis, and LLM API credentials.

Never commit your actual `.env` file or API keys.

### 5. Run the Application

Backend:

```bash
uvicorn app.main:app --reload
```

Frontend:

```bash
npm run dev
```

*These commands will become usable once the corresponding application modules and configuration files have been implemented.*

## 🔍 Expected Workflow

1. User submits a bug report.
2. Backend receives and stores the report.
3. AI analyzes the bug description.
4. Background task is created.
5. Playwright launches a browser and attempts reproduction.
6. Screenshots and error logs are collected.
7. AI generates an investigation summary and suggested test cases.
8. Results are displayed on the dashboard.

## 🔐 Security Considerations

- Store API keys in environment variables.
- Never expose database credentials.
- Validate submitted URLs.
- Restrict browser automation to authorized websites.
- Apply browser execution timeouts and resource limits.
- Protect stored screenshots and debugging evidence.

## 🚀 Project Goals

- Reduce manual effort in bug investigation.
- Improve the efficiency of software testing.
- Automate repetitive debugging workflows.
- Explore practical applications of AI in software engineering.
- Build an extensible platform for automated bug reproduction.

## 📈 Future Enhancements

- GitHub Issues integration.
- Automatic bug report creation.
- CI/CD integration.
- Advanced AI debugging recommendations.
- Multi-browser testing.
- Duplicate bug detection.
- More advanced automated regression testing.

## 👨‍💻 Development Status

**Status:** Initial Development / Work in Progress

This project is currently under development. Features and implementation details will be updated as development progresses.

## 🤝 Contributions

Contributions, suggestions, and improvements are welcome.

For major changes, please open an issue to discuss the proposed changes first.

## 📄 License

This project is intended for educational and research purposes. A suitable open-source license will be added as the project develops.

---

**AI Bug Reproduction Agent — Making Software Debugging Smarter, Faster, and More Automated.**
>>>>>>> 60e0b0ba44eacaafee9ff579b1e1cca7172e713b
