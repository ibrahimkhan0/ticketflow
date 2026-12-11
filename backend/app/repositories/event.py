from collections.abc import Sequence
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.event import Event
from app.schemas.event import (
    EventCreate,
    EventSearch,
    EventUpdate,
)


class EventRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(
        self,
        event_id: int,
        *,
        for_update: bool = False,
    ) -> Event | None:
        statement = select(Event).where(Event.id == event_id)

        if for_update:
            statement = statement.with_for_update()
            statement = statement.execution_options(populate_existing=True)

        return self.db.scalar(statement)

    def get_by_code(
        self,
        event_code: str,
    ) -> Event | None:
        return self.db.scalar(select(Event).where(Event.event_code == event_code))

    def list_upcoming(self) -> Sequence[Event]:
        statement = (
            select(Event)
            .where(Event.starts_at > datetime.now(UTC))
            .order_by(Event.starts_at, Event.id)
        )

        return self.db.scalars(statement).all()

    def create(self, data: EventCreate) -> Event:
        event = Event(**data.model_dump())

        self.db.add(event)
        self.db.flush()

        return event

    def update(
        self,
        event: Event,
        data: EventUpdate,
    ) -> Event:
        for field, value in data.model_dump().items():
            setattr(event, field, value)

        self.db.flush()

        return event

    def delete(self, event: Event) -> None:
        self.db.delete(event)
        self.db.flush()

    def search(
        self,
        filters: EventSearch,
    ) -> Sequence[Event]:
        statement = select(Event).where(Event.starts_at > datetime.now(UTC))

        if filters.name:
            statement = statement.where(
                func.lower(Event.name).contains(
                    filters.name.strip().lower(),
                    autoescape=True,
                )
            )

        if filters.venue:
            statement = statement.where(
                func.lower(Event.venue).contains(
                    filters.venue.strip().lower(),
                    autoescape=True,
                )
            )

        if filters.category:
            statement = statement.where(
                func.lower(Event.category) == filters.category.strip().lower()
            )

        if filters.start_date is not None:
            statement = statement.where(Event.starts_at >= filters.start_date)

        if filters.end_date is not None:
            statement = statement.where(Event.starts_at <= filters.end_date)

        if filters.min_price is not None:
            statement = statement.where(Event.ticket_price >= filters.min_price)

        if filters.max_price is not None:
            statement = statement.where(Event.ticket_price <= filters.max_price)

        statement = statement.order_by(
            Event.starts_at,
            Event.id,
        )

        return self.db.scalars(statement).all()
