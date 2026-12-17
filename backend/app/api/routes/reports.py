from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import BugReport, Investigation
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
    db.refresh(report)

    try:
        from app.workers.celery_app import investigate_report
        investigate_report.delay(investigation.id)
    except Exception:
        # Celery/Redis is optional for API availability. The worker can be started separately.
        pass
    return report
