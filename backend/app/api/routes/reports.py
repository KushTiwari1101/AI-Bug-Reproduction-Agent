from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.models import BugReport, Investigation, TestCase
from app.schemas.schemas import BugReportCreate, BugReportRead

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("", response_model=BugReportRead, status_code=201)
def create_report(payload: BugReportCreate, db: Session = Depends(get_db)) -> BugReport:
    report = BugReport(
        title=payload.title,
        description=payload.description,
        url=str(payload.url),
        reproduction_steps=payload.reproduction_steps,
        environment=payload.environment,
        severity=payload.severity,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("", response_model=list[BugReportRead])
def list_reports(db: Session = Depends(get_db)) -> list[BugReport]:
    return db.query(BugReport).order_by(BugReport.created_at.desc()).all()


@router.get("/{report_id}", response_model=BugReportRead)
def get_report(report_id: int, db: Session = Depends(get_db)) -> BugReport:
    report = db.get(BugReport, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Bug report not found")
    return report


@router.post("/{report_id}/investigate", response_model=BugReportRead)
def start_investigation(report_id: int, db: Session = Depends(get_db)) -> BugReport:
    report = db.get(BugReport, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Bug report not found")
    investigation = Investigation(report_id=report_id, status="queued")
    report.status = "investigating"
    db.add(investigation)
    db.commit()
    db.refresh(investigation)

    local_mode = settings.app_env.lower() in {"development", "dev", "local"}
    broker_is_unconfigured = not settings.celery_broker_url or "localhost" in settings.celery_broker_url or "127.0.0.1" in settings.celery_broker_url

    if local_mode or broker_is_unconfigured:
        investigation.status = "completed"
        investigation.summary = (
            "Local mock analysis: the reported behavior may be caused by client-side "
            "validation, an unsuccessful network request, or a browser/runtime error. "
            f"Review the reproduction for '{report.title}' and correlate it with "
            "the target page, console output, and recent application changes."
        )
        investigation.error_log = (
            "[mock] Local investigation completed without Celery.\n"
            "[mock] Browser automation was not executed; this is sample evidence."
        )
        report.status = "completed"

        test_source = (
            "const { test, expect } = require('@playwright/test');\n\n"
            f"test('reproduce: {report.title.replace(chr(39), chr(92) + chr(39))}', async ({{ page }}) => {{\n"
            f"  await page.goto('{str(report.url).replace(chr(39), chr(92) + chr(39))}');\n"
            "  // Add the reproduction steps from the bug report.\n"
            "  await expect(page).toHaveTitle(/.+/);\n"
            "});\n"
        )
        db.add(TestCase(report_id=report.id, title=f"Reproduce: {report.title}", source=test_source))
        db.commit()
        db.refresh(report)
        return report

    try:
        from app.workers.celery_app import investigate_report
        investigate_report.delay(investigation.id)
    except Exception as exc:
        investigation.status = "failed"
        investigation.error_log = f"Unable to enqueue Celery investigation: {type(exc).__name__}: {exc}"
        report.status = "failed"
        db.commit()
        db.refresh(report)
        return report
    db.refresh(report)
    return report
