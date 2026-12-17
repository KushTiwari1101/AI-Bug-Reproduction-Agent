"""Collect feature routers in one place so main.py stays small."""

from fastapi import APIRouter

from app.api.routes import health, reports, test_cases

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(reports.router)
api_router.include_router(test_cases.router)
