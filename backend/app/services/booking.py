from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.repositories.booking import BookingRepository
from app.repositories.event import EventRepository
from app.schemas.booking import BookingHistoryResponse
from app.services.event import EventNotFoundError

MAX_SEATS = 2_147_483_647


class BookingNotFoundError(Exception):
    pass


class BookingConflictError(Exception):
    pass


class BookingOwnershipError(Exception):
    pass


class InventoryConflictError(Exception):
    pass


class BookingService:
    def __init__(self, db: Session):
        self.db = db
        self.events = EventRepository(db)
        self.bookings = BookingRepository(db)

    def _get_locked_event(self, event_id: int) -> Event:
        event = self.events.get_by_id(
            event_id,
            for_update=True,
        )

        if event is None:
            raise EventNotFoundError("Event not found.")

        return event

    def book_tickets(
        self,
        event_id: int,
        user_id: int,
        tickets: int,
    ) -> Booking:
        try:
            event = self._get_locked_event(event_id)

            if event.starts_at <= datetime.now(UTC):
                raise BookingConflictError("This event has already started.")

            if tickets > event.seats_available:
                raise BookingConflictError("Not enough seats available.")

            total_price = event.ticket_price * tickets

            event.seats_available -= tickets

            booking = self.bookings.create(
                user_id=user_id,
                event_id=event_id,
                tickets=tickets,
                total_price=total_price,
            )

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        return booking

    def add_seats(
        self,
        event_id: int,
        seats: int,
    ) -> Event:
        try:
            event = self._get_locked_event(event_id)

            if event.seats_available + seats > MAX_SEATS:
                raise InventoryConflictError(
                    "Seat inventory exceeds the supported limit."
                )

            event.seats_available += seats

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        return event

    def list_bookings(
        self,
        user_id: int,
    ) -> list[BookingHistoryResponse]:
        records = self.bookings.list_by_user(user_id)

        return [
            BookingHistoryResponse(
                id=booking.id,
                user_id=booking.user_id,
                event_id=booking.event_id,
                tickets=booking.tickets,
                total_price=booking.total_price,
                booked_at=booking.booked_at,
                status=booking.status,
                event_name=event.name,
                event_venue=event.venue,
                event_starts_at=event.starts_at,
            )
            for booking, event in records
        ]

    def cancel_booking(
        self,
        booking_id: int,
        user_id: int,
    ) -> Booking:
        try:
            booking = self.bookings.get_by_id(
                booking_id,
                for_update=True,
            )

            if booking is None:
                raise BookingNotFoundError("Booking not found.")

            if booking.user_id != user_id:
                raise BookingOwnershipError("You can only cancel your own bookings.")

            if booking.status == "cancelled":
                raise BookingConflictError("This booking has already been cancelled.")

            event = self._get_locked_event(booking.event_id)

            if event.starts_at <= datetime.now(UTC):
                raise BookingConflictError("Cannot cancel after the event has started.")

            if event.seats_available + booking.tickets > MAX_SEATS:
                raise InventoryConflictError(
                    "Seat inventory exceeds the supported limit."
                )

            event.seats_available += booking.tickets
            booking.status = "cancelled"

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        return booking
