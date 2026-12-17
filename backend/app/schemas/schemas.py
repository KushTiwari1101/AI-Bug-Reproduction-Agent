from datetime import datetime

from pydantic import BaseModel, HttpUrl


class BugReportCreate(BaseModel):
    title: str
    description: str
    url: HttpUrl
    reproduction_steps: str = ""
    environment: str = ""
    severity: str = "medium"


class InvestigationRead(BaseModel):
    id: int
    status: str
    summary: str | None = None
    error_log: str | None = None
    screenshot_path: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TestRunRead(BaseModel):
    id: int
    status: str
    output: str | None = None
    started_at: datetime

    model_config = {"from_attributes": True}


class TestCaseRead(BaseModel):
    id: int
    title: str
    source: str
    created_at: datetime
    runs: list[TestRunRead] = []

    model_config = {"from_attributes": True}


class BugReportRead(BaseModel):
    id: int
    title: str
    description: str
    url: str
    reproduction_steps: str | None = None
    environment: str | None = None
    severity: str | None = None
    status: str
    created_at: datetime
    investigations: list[InvestigationRead] = []
    test_cases: list[TestCaseRead] = []

    model_config = {"from_attributes": True}
