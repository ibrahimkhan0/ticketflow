import pytest

pytestmark = pytest.mark.integration


def test_admin_can_add_seats(client, admin_headers, bookable_event, db_session):
    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 150

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 150


def test_regular_user_cannot_add_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 50},
        headers=user_headers,
    )

    assert response.status_code == 403

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100


def test_add_seats_requires_authentication(client, bookable_event):
    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 50},
    )

    assert response.status_code == 401


@pytest.mark.parametrize(
    "seats",
    [0, -1, 2.5, True, "50", None],
)
def test_invalid_seat_count_is_rejected(
    client, admin_headers, bookable_event, db_session, seats
):
    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": seats},
        headers=admin_headers,
    )

    assert response.status_code == 422

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100


def test_add_seats_to_nonexistent_event_returns_404(client, admin_headers):
    response = client.post(
        "/api/events/999999/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )

    assert response.status_code == 404


def test_admin_can_reopen_sold_out_event(
    client, admin_headers, bookable_event, db_session
):
    bookable_event.seats_available = 0
    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 25},
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 25


def test_adding_seats_cannot_overflow_inventory(
    client, admin_headers, bookable_event, db_session
):
    bookable_event.seats_available = 2_147_483_647
    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/add-seats",
        json={"seats": 1},
        headers=admin_headers,
    )

    assert response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 2_147_483_647
