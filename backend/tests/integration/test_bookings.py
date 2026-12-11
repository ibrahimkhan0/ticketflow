from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from sqlalchemy import select

from app.models.booking import Booking

pytestmark = pytest.mark.integration


def test_user_can_book_tickets(client, user_headers, bookable_event):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 3},
        headers=user_headers,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["tickets"] == 3
    assert data["event_id"] == bookable_event.id
    assert data["status"] == "confirmed"
    assert Decimal(data["total_price"]) == Decimal("1497.00")
    assert "booked_at" in data


def test_booking_reduces_available_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 5},
        headers=user_headers,
    )

    assert response.status_code == 201

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 95


def test_booking_is_persisted(
    client, user_headers, customer, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2},
        headers=user_headers,
    )

    assert response.status_code == 201

    booking = db_session.get(Booking, response.json()["id"])

    assert booking is not None
    assert booking.user_id == customer.id
    assert booking.event_id == bookable_event.id
    assert booking.tickets == 2
    assert booking.total_price == Decimal("998.00")
    assert booking.status == "confirmed"


@pytest.mark.parametrize(
    "tickets",
    [0, -1, 1.5, True, "2", None],
)
def test_invalid_ticket_count_is_rejected(
    client, user_headers, bookable_event, db_session, tickets
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": tickets},
        headers=user_headers,
    )

    assert response.status_code == 422

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


def test_booking_requires_ticket_count(client, user_headers, bookable_event):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={},
        headers=user_headers,
    )

    assert response.status_code == 422


def test_cannot_book_more_than_available_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 101},
        headers=user_headers,
    )

    assert response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


def test_user_can_book_all_remaining_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 100},
        headers=user_headers,
    )

    assert response.status_code == 201

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 0


def test_sold_out_event_cannot_be_booked(
    client, user_headers, bookable_event, db_session
):
    bookable_event.seats_available = 0
    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 1},
        headers=user_headers,
    )

    assert response.status_code == 409


def test_past_event_cannot_be_booked(client, user_headers, bookable_event, db_session):
    bookable_event.starts_at = datetime.now(UTC) - timedelta(hours=1)

    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 1},
        headers=user_headers,
    )

    assert response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


def test_booking_nonexistent_event_returns_404(client, user_headers):
    response = client.post(
        "/api/events/999999/book",
        json={"tickets": 1},
        headers=user_headers,
    )

    assert response.status_code == 404


def test_booking_requires_authentication(client, bookable_event):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 1},
    )

    assert response.status_code == 401


def test_booking_price_is_preserved_after_event_price_changes(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2},
        headers=user_headers,
    )

    assert response.status_code == 201

    booking_id = response.json()["id"]

    bookable_event.ticket_price = Decimal("999.00")
    db_session.commit()
    db_session.expire_all()

    booking = db_session.get(Booking, booking_id)

    assert booking.total_price == Decimal("998.00")


def test_multiple_bookings_reduce_seats_correctly(
    client, user_headers, bookable_event, db_session
):
    for tickets in [10, 20, 30]:
        response = client.post(
            f"/api/events/{bookable_event.id}/book",
            json={"tickets": tickets},
            headers=user_headers,
        )

        assert response.status_code == 201

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 40
