import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


@pytest.mark.integration
def test_application_title():
    assert app.title == "TicketFlow"


@pytest.mark.integration
def test_health_check_returns_ok():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "TicketFlow",
    }


@pytest.mark.integration
def test_openapi_documentation_is_available():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert response.json()["info"]["title"] == "TicketFlow"


@pytest.mark.integration
def test_unknown_endpoint_returns_not_found():
    response = client.get("/api/nonexistent")

    assert response.status_code == 404
