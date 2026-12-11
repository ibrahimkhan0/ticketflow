from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.services.booking import (
    BookingConflictError,
    BookingService,
)

pytestmark = pytest.mark.integration


def test_concurrent_booking_of_last_seat(
    test_engine,
    db_session,
    customer,
    another_customer,
    bookable_event,
):
    bookable_event.seats_available = 1
    db_session.commit()

    event_id = bookable_event.id
    user_ids = [customer.id, another_customer.id]

    barrier = Barrier(2)

    def book(user_id):
        with Session(test_engine) as session:
            service = BookingService(session)

            barrier.wait(timeout=10)

            try:
                service.book_tickets(
                    event_id=event_id,
                    user_id=user_id,
                    tickets=1,
                )
                return "confirmed"

            except BookingConflictError:
                return "rejected"

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(book, user_ids))

    assert results.count("confirmed") == 1
    assert results.count("rejected") == 1

    db_session.expire_all()

    event = db_session.get(Event, event_id)

    bookings = db_session.scalars(
        select(Booking).where(Booking.event_id == event_id)
    ).all()

    assert event.seats_available == 0
    assert len(bookings) == 1
    assert bookings[0].tickets == 1


def test_concurrent_bookings_do_not_oversell(
    test_engine,
    db_session,
    customer,
    bookable_event,
):
    bookable_event.seats_available = 5
    db_session.commit()

    event_id = bookable_event.id
    user_id = customer.id

    barrier = Barrier(10)

    def book(_):
        with Session(test_engine) as session:
            service = BookingService(session)

            barrier.wait(timeout=10)

            try:
                service.book_tickets(
                    event_id=event_id,
                    user_id=user_id,
                    tickets=1,
                )
                return "confirmed"

            except BookingConflictError:
                return "rejected"

    with ThreadPoolExecutor(max_workers=10) as executor:
        results = list(executor.map(book, range(10)))

    assert results.count("confirmed") == 5
    assert results.count("rejected") == 5

    db_session.expire_all()

    event = db_session.get(Event, event_id)

    bookings = db_session.scalars(
        select(Booking).where(Booking.event_id == event_id)
    ).all()

    assert event.seats_available == 0
    assert len(bookings) == 5
    assert sum(booking.tickets for booking in bookings) == 5


def test_concurrent_cancellation_restores_seats_once(
    test_engine,
    db_session,
    customer,
    confirmed_booking,
    bookable_event,
):
    booking_id = confirmed_booking.id
    user_id = customer.id
    event_id = bookable_event.id

    barrier = Barrier(2)

    def cancel(_):
        with Session(test_engine) as session:
            service = BookingService(session)

            barrier.wait(timeout=10)

            try:
                service.cancel_booking(
                    booking_id=booking_id,
                    user_id=user_id,
                )
                return "cancelled"

            except BookingConflictError:
                return "rejected"

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(cancel, range(2)))

    assert results.count("cancelled") == 1
    assert results.count("rejected") == 1

    db_session.expire_all()

    event = db_session.get(Event, event_id)
    booking = db_session.get(Booking, booking_id)

    assert event.seats_available == 100
    assert booking.status == "cancelled"
