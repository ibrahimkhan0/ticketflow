from collections.abc import Sequence
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event


class BookingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(
        self,
        booking_id: int,
        *,
        for_update: bool = False,
    ) -> Booking | None:
        statement = select(Booking).where(Booking.id == booking_id)

        if for_update:
            statement = statement.with_for_update()
            statement = statement.execution_options(populate_existing=True)

        return self.db.scalar(statement)

    def create(
        self,
        user_id: int,
        event_id: int,
        tickets: int,
        total_price: Decimal,
    ) -> Booking:
        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=total_price,
            status="confirmed",
        )

        self.db.add(booking)
        self.db.flush()

        return booking

    def list_by_user(self, user_id: int) -> Sequence:
        statement = (
            select(Booking, Event)
            .join(Event, Booking.event_id == Event.id)
            .where(Booking.user_id == user_id)
            .order_by(
                Booking.booked_at.desc(),
                Booking.id.desc(),
            )
        )

        return self.db.execute(statement).all()
