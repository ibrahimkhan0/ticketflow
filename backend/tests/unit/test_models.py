import pytest

from app.db.base import Base
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User


@pytest.mark.unit
def test_user_model_has_required_columns():
    expected_columns = {
        "id",
        "email",
        "password_hash",
        "role",
        "created_at",
    }

    assert expected_columns.issubset(User.__table__.columns.keys())


@pytest.mark.unit
def test_event_model_has_required_columns():
    expected_columns = {
        "id",
        "event_code",
        "name",
        "venue",
        "category",
        "starts_at",
        "ticket_price",
        "seats_available",
    }

    assert expected_columns.issubset(Event.__table__.columns.keys())


@pytest.mark.unit
def test_booking_model_has_required_columns():
    expected_columns = {
        "id",
        "user_id",
        "event_id",
        "tickets",
        "total_price",
        "booked_at",
        "status",
    }

    assert expected_columns.issubset(Booking.__table__.columns.keys())


@pytest.mark.unit
def test_user_email_is_unique():
    assert User.__table__.columns["email"].unique is True


@pytest.mark.unit
def test_event_code_is_unique():
    assert Event.__table__.columns["event_code"].unique is True


@pytest.mark.unit
def test_booking_references_user():
    foreign_keys = Booking.__table__.columns["user_id"].foreign_keys

    assert any(key.target_fullname == "users.id" for key in foreign_keys)


@pytest.mark.unit
def test_booking_references_event():
    foreign_keys = Booking.__table__.columns["event_id"].foreign_keys

    assert any(key.target_fullname == "events.id" for key in foreign_keys)


@pytest.mark.unit
def test_all_models_registered_in_metadata():
    assert {"users", "events", "bookings"}.issubset(Base.metadata.tables.keys())
