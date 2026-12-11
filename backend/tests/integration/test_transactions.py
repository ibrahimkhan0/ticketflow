import pytest
from sqlalchemy import select

from app.models.booking import Booking
from app.repositories.booking import BookingRepository
from app.services.booking import BookingService

pytestmark = pytest.mark.integration


def test_failed_booking_rolls_back_seat_changes(
    db_session,
    customer,
    bookable_event,
    monkeypatch,
):
    def fail_after_flush(self, **kwargs):
        db_session.flush()
        raise RuntimeError("Simulated booking failure")

    monkeypatch.setattr(
        BookingRepository,
        "create",
        fail_after_flush,
    )

    service = BookingService(db_session)

    with pytest.raises(
        RuntimeError,
        match="Simulated booking failure",
    ):
        service.book_tickets(
            event_id=bookable_event.id,
            user_id=customer.id,
            tickets=5,
        )

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None
