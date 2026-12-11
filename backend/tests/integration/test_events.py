from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from app.models.event import Event

pytestmark = pytest.mark.integration

EVENTS_URL = "/api/events"


@pytest.fixture
def event_payload():
    return {
        "event_code": "EVT001",
        "name": "Tech Conference 2027",
        "venue": "Delhi Convention Centre",
        "category": "conference",
        "starts_at": (datetime.now(UTC) + timedelta(days=30)).isoformat(),
        "ticket_price": "499.00",
        "seats_available": 100,
    }


@pytest.fixture
def event_update_payload(event_payload):
    payload = event_payload.copy()
    payload.pop("seats_available")

    return payload


@pytest.fixture
def existing_event(db_session):
    event = Event(
        event_code="EVT001",
        name="Tech Conference 2027",
        venue="Delhi Convention Centre",
        category="conference",
        starts_at=datetime.now(UTC) + timedelta(days=30),
        ticket_price=Decimal("499.00"),
        seats_available=100,
    )

    db_session.add(event)
    db_session.commit()

    return event


def test_admin_can_create_event(client, admin_headers, event_payload):
    response = client.post(
        EVENTS_URL,
        json=event_payload,
        headers=admin_headers,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["event_code"] == event_payload["event_code"]
    assert data["name"] == event_payload["name"]
    assert data["seats_available"] == 100
    assert "id" in data


def test_created_event_is_persisted(client, admin_headers, event_payload, db_session):
    response = client.post(
        EVENTS_URL,
        json=event_payload,
        headers=admin_headers,
    )

    assert response.status_code == 201

    event = db_session.get(Event, response.json()["id"])

    assert event is not None
    assert event.ticket_price == Decimal("499.00")


def test_regular_user_cannot_create_event(client, user_headers, event_payload):
    response = client.post(
        EVENTS_URL,
        json=event_payload,
        headers=user_headers,
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_create_event(client, event_payload):
    response = client.post(
        EVENTS_URL,
        json=event_payload,
    )

    assert response.status_code == 401


def test_duplicate_event_code_is_rejected(
    client, admin_headers, event_payload, existing_event
):
    response = client.post(
        EVENTS_URL,
        json=event_payload,
        headers=admin_headers,
    )

    assert response.status_code == 409


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("event_code", ""),
        ("name", ""),
        ("venue", ""),
        ("category", ""),
        ("ticket_price", -100),
        ("ticket_price", "10.999"),
        ("seats_available", -1),
        ("seats_available", 2.5),
        ("seats_available", True),
        ("starts_at", "invalid-date"),
    ],
)
def test_invalid_event_data_is_rejected(
    client, admin_headers, event_payload, field, value
):
    event_payload[field] = value

    response = client.post(
        EVENTS_URL,
        json=event_payload,
        headers=admin_headers,
    )

    assert response.status_code == 422


def test_authenticated_user_can_view_events(client, user_headers, existing_event):
    response = client.get(
        EVENTS_URL,
        headers=user_headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == existing_event.id


def test_unauthenticated_user_cannot_view_events(client):
    response = client.get(EVENTS_URL)

    assert response.status_code == 401


def test_past_events_are_excluded(client, user_headers, existing_event, db_session):
    past_event = Event(
        event_code="PAST001",
        name="Past Conference",
        venue="Mumbai",
        category="conference",
        starts_at=datetime.now(UTC) - timedelta(days=1),
        ticket_price=Decimal("200.00"),
        seats_available=50,
    )

    db_session.add(past_event)
    db_session.commit()

    response = client.get(
        EVENTS_URL,
        headers=user_headers,
    )

    assert response.status_code == 200

    event_ids = [event["id"] for event in response.json()]

    assert existing_event.id in event_ids
    assert past_event.id not in event_ids


def test_admin_can_update_event(
    client, admin_headers, existing_event, event_update_payload
):
    event_update_payload["name"] = "Updated Tech Conference"
    event_update_payload["ticket_price"] = "599.00"

    response = client.put(
        f"{EVENTS_URL}/{existing_event.id}",
        json=event_update_payload,
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Tech Conference"
    assert Decimal(response.json()["ticket_price"]) == Decimal("599.00")


def test_regular_user_cannot_update_event(
    client, user_headers, existing_event, event_update_payload
):
    response = client.put(
        f"{EVENTS_URL}/{existing_event.id}",
        json=event_update_payload,
        headers=user_headers,
    )

    assert response.status_code == 403


def test_update_nonexistent_event_returns_404(
    client, admin_headers, event_update_payload
):
    response = client.put(
        f"{EVENTS_URL}/999999",
        json=event_update_payload,
        headers=admin_headers,
    )

    assert response.status_code == 404


def test_update_with_duplicate_event_code_is_rejected(
    client,
    admin_headers,
    existing_event,
    event_update_payload,
    db_session,
):
    another_event = Event(
        event_code="EVT002",
        name="Music Festival",
        venue="Mumbai",
        category="concert",
        starts_at=datetime.now(UTC) + timedelta(days=10),
        ticket_price=Decimal("999.00"),
        seats_available=200,
    )

    db_session.add(another_event)
    db_session.commit()

    event_update_payload["event_code"] = "EVT002"

    response = client.put(
        f"{EVENTS_URL}/{existing_event.id}",
        json=event_update_payload,
        headers=admin_headers,
    )

    assert response.status_code == 409


def test_admin_can_delete_event(client, admin_headers, existing_event, db_session):
    event_id = existing_event.id

    response = client.delete(
        f"{EVENTS_URL}/{event_id}",
        headers=admin_headers,
    )

    assert response.status_code == 204

    db_session.expire_all()

    assert db_session.get(Event, event_id) is None


def test_regular_user_cannot_delete_event(client, user_headers, existing_event):
    response = client.delete(
        f"{EVENTS_URL}/{existing_event.id}",
        headers=user_headers,
    )

    assert response.status_code == 403


def test_delete_nonexistent_event_returns_404(client, admin_headers):
    response = client.delete(
        f"{EVENTS_URL}/999999",
        headers=admin_headers,
    )

    assert response.status_code == 404


def test_event_list_is_empty_when_no_events_exist(client, user_headers):
    response = client.get(
        EVENTS_URL,
        headers=user_headers,
    )

    assert response.status_code == 200
    assert response.json() == []
