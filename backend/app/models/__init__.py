"""SQLAlchemy models. Tables are added with the database module."""
from app.models.models import BugReport, Investigation, TestCase, TestRun

__all__ = ["BugReport", "Investigation", "TestCase", "TestRun"]
