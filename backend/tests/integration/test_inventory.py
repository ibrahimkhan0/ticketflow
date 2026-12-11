import pytest

pytestmark = pytest.mark.integration


def event_update_payload(event):
    return {
        "event_code": event.event_code,
        "name": "Updated Technology Summit",
        "venue": event.venue,
        "category": event.category,
        "starts_at": event.starts_at.isoformat(),
        "ticket_price": str(event.ticket_price),
    }


def test_event_update_preserves_available_seats(
    client,
    admin_headers,
    bookable_event,
    confirmed_booking,
    db_session,
):
    assert bookable_event.seats_available == 97

    response = client.put(
        f"/api/events/{bookable_event.id}",
        json=event_update_payload(bookable_event),
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Technology Summit"

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 97


def test_event_update_cannot_overwrite_seat_inventory(
    client,
    admin_headers,
    bookable_event,
    confirmed_booking,
    db_session,
):
    payload = event_update_payload(bookable_event)
    payload["seats_available"] = 100

    response = client.put(
        f"/api/events/{bookable_event.id}",
        json=payload,
        headers=admin_headers,
    )

    assert response.status_code == 422

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 97


def test_admin_can_add_seats_after_booking(
    client,
    admin_headers,
    bookable_event,
    confirmed_booking,
    db_session,
):
    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 20},
        headers=admin_headers,
    )

    assert response.status_code == 200

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 117
