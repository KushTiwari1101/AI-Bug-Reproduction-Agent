from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import TestCase, TestRun

router = APIRouter(prefix="/test-cases", tags=["test-cases"])


@router.post("/{test_case_id}/runs")
def run_test_case(test_case_id: int, db: Session = Depends(get_db)) -> dict:
    test_case = db.get(TestCase, test_case_id)
    if not test_case:
        raise HTTPException(status_code=404, detail="Test case not found")
    run = TestRun(test_case_id=test_case_id, status="queued", output="Execution is handled by a configured test runner.")
    db.add(run)
    db.commit()
    db.refresh(run)
    return {"id": run.id, "status": run.status, "output": run.output}
