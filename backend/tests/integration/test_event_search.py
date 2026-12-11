from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from app.models.event import Event

pytestmark = pytest.mark.integration

SEARCH_URL = "/api/events/search"


@pytest.fixture
def sample_events(db_session):
    now = datetime.now(UTC)

    events = [
        Event(
            event_code="EVT001",
            name="Tech Conference",
            venue="Delhi",
            category="conference",
            starts_at=now + timedelta(days=10),
            ticket_price=Decimal("499.00"),
            seats_available=100,
        ),
        Event(
            event_code="EVT002",
            name="Music Festival",
            venue="Mumbai",
            category="concert",
            starts_at=now + timedelta(days=20),
            ticket_price=Decimal("999.00"),
            seats_available=200,
        ),
        Event(
            event_code="EVT003",
            name="Cricket Championship",
            venue="Delhi",
            category="sports",
            starts_at=now + timedelta(days=30),
            ticket_price=Decimal("1499.00"),
            seats_available=300,
        ),
    ]

    db_session.add_all(events)
    db_session.commit()

    return events


@pytest.mark.parametrize(
    ("params", "expected_codes"),
    [
        ({"name": "tech"}, ["EVT001"]),
        ({"name": "MUSIC"}, ["EVT002"]),
        ({"venue": "delhi"}, ["EVT001", "EVT003"]),
        ({"category": "concert"}, ["EVT002"]),
        ({"min_price": 500}, ["EVT002", "EVT003"]),
        ({"max_price": 500}, ["EVT001"]),
        (
            {"min_price": 500, "max_price": 1200},
            ["EVT002"],
        ),
        (
            {"venue": "Delhi", "category": "sports"},
            ["EVT003"],
        ),
        ({"name": "nonexistent"}, []),
        ({}, ["EVT001", "EVT002", "EVT003"]),
    ],
)
def test_event_search_filters(
    client,
    user_headers,
    sample_events,
    params,
    expected_codes,
):
    response = client.get(
        SEARCH_URL,
        params=params,
        headers=user_headers,
    )

    assert response.status_code == 200

    actual_codes = {event["event_code"] for event in response.json()}

    assert actual_codes == set(expected_codes)


def test_search_by_date_range(client, user_headers, sample_events):
    now = datetime.now(UTC)

    response = client.get(
        SEARCH_URL,
        params={
            "start_date": (now + timedelta(days=15)).isoformat(),
            "end_date": (now + timedelta(days=25)).isoformat(),
        },
        headers=user_headers,
    )

    assert response.status_code == 200

    codes = [event["event_code"] for event in response.json()]

    assert codes == ["EVT002"]


def test_invalid_price_range_is_rejected(client, user_headers):
    response = client.get(
        SEARCH_URL,
        params={
            "min_price": 1000,
            "max_price": 500,
        },
        headers=user_headers,
    )

    assert response.status_code == 422


def test_invalid_date_range_is_rejected(client, user_headers):
    now = datetime.now(UTC)

    response = client.get(
        SEARCH_URL,
        params={
            "start_date": (now + timedelta(days=20)).isoformat(),
            "end_date": (now + timedelta(days=10)).isoformat(),
        },
        headers=user_headers,
    )

    assert response.status_code == 422


def test_search_requires_authentication(client):
    response = client.get(SEARCH_URL)

    assert response.status_code == 401
