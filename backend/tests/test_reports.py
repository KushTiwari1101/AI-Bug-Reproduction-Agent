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
