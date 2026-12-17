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
