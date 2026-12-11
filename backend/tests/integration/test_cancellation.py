from datetime import UTC, datetime, timedelta

import pytest

pytestmark = pytest.mark.integration


def test_user_can_view_own_bookings(client, user_headers, confirmed_booking):
    response = client.get(
        "/api/bookings/me",
        headers=user_headers,
    )

    assert response.status_code == 200

    bookings = response.json()

    assert len(bookings) == 1
    assert bookings[0]["id"] == confirmed_booking.id
    assert bookings[0]["status"] == "confirmed"


def test_user_cannot_view_other_users_bookings(
    client, another_user_headers, confirmed_booking
):
    response = client.get(
        "/api/bookings/me",
        headers=another_user_headers,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_booking_history_requires_authentication(client):
    response = client.get("/api/bookings/me")

    assert response.status_code == 401


def test_user_can_cancel_own_booking(
    client, user_headers, confirmed_booking, db_session
):
    response = client.post(
        f"/api/bookings/{confirmed_booking.id}/cancel",
        headers=user_headers,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    db_session.refresh(confirmed_booking)

    assert confirmed_booking.status == "cancelled"


def test_cancellation_restores_available_seats(
    client,
    user_headers,
    confirmed_booking,
    bookable_event,
    db_session,
):
    assert bookable_event.seats_available == 97

    response = client.post(
        f"/api/bookings/{confirmed_booking.id}/cancel",
        headers=user_headers,
    )

    assert response.status_code == 200

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100


def test_booking_cannot_be_cancelled_twice(
    client,
    user_headers,
    confirmed_booking,
    bookable_event,
    db_session,
):
    url = f"/api/bookings/{confirmed_booking.id}/cancel"

    first_response = client.post(url, headers=user_headers)

    assert first_response.status_code == 200

    second_response = client.post(url, headers=user_headers)

    assert second_response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100


def test_user_cannot_cancel_another_users_booking(
    client,
    another_user_headers,
    confirmed_booking,
    bookable_event,
    db_session,
):
    response = client.post(
        f"/api/bookings/{confirmed_booking.id}/cancel",
        headers=another_user_headers,
    )

    assert response.status_code == 403

    db_session.refresh(confirmed_booking)
    db_session.refresh(bookable_event)

    assert confirmed_booking.status == "confirmed"
    assert bookable_event.seats_available == 97


def test_booking_cannot_be_cancelled_after_event_starts(
    client,
    user_headers,
    confirmed_booking,
    bookable_event,
    db_session,
):
    bookable_event.starts_at = datetime.now(UTC) - timedelta(hours=1)

    db_session.commit()

    response = client.post(
        f"/api/bookings/{confirmed_booking.id}/cancel",
        headers=user_headers,
    )

    assert response.status_code == 409

    db_session.refresh(confirmed_booking)
    db_session.refresh(bookable_event)

    assert confirmed_booking.status == "confirmed"
    assert bookable_event.seats_available == 97


def test_cancelling_nonexistent_booking_returns_404(client, user_headers):
    response = client.post(
        "/api/bookings/999999/cancel",
        headers=user_headers,
    )

    assert response.status_code == 404


def test_cancellation_requires_authentication(client, confirmed_booking):
    response = client.post(f"/api/bookings/{confirmed_booking.id}/cancel")

    assert response.status_code == 401


def test_cancelled_booking_remains_in_history(client, user_headers, confirmed_booking):
    cancellation = client.post(
        f"/api/bookings/{confirmed_booking.id}/cancel",
        headers=user_headers,
    )

    assert cancellation.status_code == 200

    response = client.get(
        "/api/bookings/me",
        headers=user_headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["status"] == "cancelled"


def test_event_with_bookings_cannot_be_deleted(
    client, admin_headers, confirmed_booking, bookable_event
):
    response = client.delete(
        f"/api/events/{bookable_event.id}",
        headers=admin_headers,
    )

    assert response.status_code == 409
