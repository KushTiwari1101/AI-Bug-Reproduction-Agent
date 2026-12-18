from fastapi.testclient import TestClient

from app.main import app


def test_create_and_list_report() -> None:
    with TestClient(app) as client:
        created = client.post(
            "/reports",
            json={
                "title": "Checkout fails",
                "description": "Submitting checkout returns an error.",
                "url": "https://example.com/checkout",
            },
        )

        assert created.status_code == 201
        report = created.json()
        assert report["title"] == "Checkout fails"

        listed = client.get("/reports")
        assert listed.status_code == 200
        assert any(item["id"] == report["id"] for item in listed.json())


def test_local_investigation_populates_analysis_and_test_case() -> None:
    with TestClient(app) as client:
        created = client.post(
            "/reports",
            json={
                "title": "Button does not respond",
                "description": "The submit button does nothing.",
                "url": "https://example.com/form",
            },
        )
        report_id = created.json()["id"]

        investigation = client.post(f"/reports/{report_id}/investigate")

        assert investigation.status_code == 200
        assert investigation.json()["status"] == "completed"

        detail = client.get(f"/reports/{report_id}")
        assert detail.status_code == 200
        body = detail.json()
        assert body["investigations"][0]["status"] == "completed"
        assert "Local mock analysis" in body["investigations"][0]["summary"]
        assert body["test_cases"]
        assert "page.goto" in body["test_cases"][0]["source"]
