from celery import Celery
import httpx

from app.core.config import settings

celery_app = Celery(
    "ai_bug_reproduction",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)
celery_app.conf.update(task_track_started=True)


def upload_screenshot_to_supabase(local_path: str, investigation_id: int) -> str | None:
    if not settings.supabase_url or not settings.supabase_storage_key:
        return None

    object_path = f"investigations/investigation-{investigation_id}.png"
    headers = {
        "apikey": settings.supabase_storage_key,
        "Authorization": f"Bearer {settings.supabase_storage_key}",
        "Content-Type": "image/png",
        "x-upsert": "true",
    }
    base_url = settings.supabase_url.rstrip("/")
    with open(local_path, "rb") as screenshot:
        uploaded = httpx.post(
            f"{base_url}/storage/v1/object/{settings.supabase_storage_bucket}/{object_path}",
            headers=headers,
            content=screenshot.read(),
            timeout=60,
        )
    uploaded.raise_for_status()

    signed = httpx.post(
        f"{base_url}/storage/v1/object/sign/{settings.supabase_storage_bucket}/{object_path}",
        headers={"apikey": settings.supabase_storage_key, "Authorization": f"Bearer {settings.supabase_storage_key}"},
        json={"expiresIn": 604800},
        timeout=30,
    )
    signed.raise_for_status()
    signed_url = signed.json().get("signedURL")
    if not signed_url:
        return None
    if signed_url.startswith("http"):
        return signed_url
    return f"{base_url}/storage/v1{signed_url}"


@celery_app.task(name="investigate_report")
def investigate_report(investigation_id: int) -> dict:
    from app.core.database import SessionLocal
    from app.models import BugReport, Investigation, TestCase

    db = SessionLocal()
    try:
        investigation = db.get(Investigation, investigation_id)
        if not investigation:
            return {"error": "Investigation not found"}
        report = db.get(BugReport, investigation.report_id)
        if not report:
            return {"error": "Bug report not found"}

        investigation.status = "running"
        db.commit()
        logs: list[str] = []
        screenshot_path = None

        try:
            from playwright.sync_api import sync_playwright

            settings.screenshot_path().mkdir(parents=True, exist_ok=True)
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(headless=True)
                page = browser.new_page()
                page.on("console", lambda message: logs.append(f"[console.{message.type}] {message.text}"))
                page.on("pageerror", lambda error: logs.append(f"[pageerror] {error}"))
                response = page.goto(report.url, wait_until="networkidle", timeout=30000)
                screenshot_path = str(settings.screenshot_path() / f"investigation-{investigation_id}.png")
                page.screenshot(path=screenshot_path, full_page=True)
                logs.append(f"[navigation] status={response.status if response else 'none'}")
                browser.close()
        except Exception as exc:
            logs.append(f"[automation-error] {type(exc).__name__}: {exc}")

        if screenshot_path:
            uploaded_path = upload_screenshot_to_supabase(screenshot_path, investigation_id)
            if uploaded_path:
                screenshot_path = uploaded_path

        evidence = "\n".join(logs) or "No browser logs captured."
        summary = "Browser capture completed."
        try:
            summary = analyze_with_llm(report.description, evidence)
        except Exception as exc:
            summary = f"AI analysis unavailable: {exc}"

        investigation.status = "completed" if screenshot_path else "failed"
        investigation.summary = summary
        investigation.error_log = evidence
        investigation.screenshot_path = screenshot_path
        report.status = investigation.status

        test_source = (
            "const { test, expect } = require('@playwright/test');\n\n"
            f"test('reproduce reported bug', async ({{ page }}) => {{\n"
            f"  await page.goto('{report.url}');\n"
            f"  // Report: {report.description.replace(chr(10), ' ')[:200]}\n"
            "  await expect(page).toHaveTitle(/.+/);\n});\n"
        )
        db.add(TestCase(report_id=report.id, title=f"Reproduce: {report.title}", source=test_source))
        db.commit()
        return {"investigation_id": investigation_id, "status": investigation.status}
    finally:
        db.close()


def analyze_with_llm(description: str, evidence: str) -> str:
    if not settings.llm_api_key:
        return "Possible cause not determined (LLM_API_KEY is not configured)."
    import httpx

    response = httpx.post(
        f"{settings.llm_api_base.rstrip('/')}/chat/completions",
        headers={"Authorization": f"Bearer {settings.llm_api_key}", "Content-Type": "application/json"},
        json={
            "model": settings.llm_model,
            "messages": [
                {"role": "system", "content": "Analyze bug reports and browser evidence. Return concise possible causes."},
                {"role": "user", "content": f"Bug: {description}\nEvidence:\n{evidence}"},
            ],
        },
        timeout=30,
    )
    response.raise_for_status()
    return response.json()["choices"][0]["message"]["content"].strip()
