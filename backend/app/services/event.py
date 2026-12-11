from collections.abc import Sequence

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.event import Event
from app.repositories.event import EventRepository
from app.schemas.event import (
    EventCreate,
    EventSearch,
    EventUpdate,
)


class EventNotFoundError(Exception):
    pass


class DuplicateEventCodeError(Exception):
    pass


class EventDeletionError(Exception):
    pass


class EventService:
    def __init__(self, db: Session):
        self.db = db
        self.events = EventRepository(db)

    def get_event(
        self,
        event_id: int,
        *,
        for_update: bool = False,
    ) -> Event:
        event = self.events.get_by_id(
            event_id,
            for_update=for_update,
        )

        if event is None:
            raise EventNotFoundError("Event not found.")

        return event

    def create_event(self, data: EventCreate) -> Event:
        if self.events.get_by_code(data.event_code):
            raise DuplicateEventCodeError("An event with this code already exists.")

        try:
            event = self.events.create(data)
            self.db.commit()

        except IntegrityError as error:
            self.db.rollback()

            if getattr(error.orig, "sqlstate", None) == "23505":
                raise DuplicateEventCodeError(
                    "An event with this code already exists."
                ) from error

            raise

        return event

    def list_events(self) -> Sequence[Event]:
        return self.events.list_upcoming()

    def search_events(
        self,
        filters: EventSearch,
    ) -> Sequence[Event]:
        return self.events.search(filters)

    def update_event(
        self,
        event_id: int,
        data: EventUpdate,
    ) -> Event:
        event = self.get_event(
            event_id,
            for_update=True,
        )

        existing_event = self.events.get_by_code(data.event_code)

        if existing_event is not None and existing_event.id != event_id:
            self.db.rollback()

            raise DuplicateEventCodeError("An event with this code already exists.")

        try:
            event = self.events.update(event, data)
            self.db.commit()

        except IntegrityError as error:
            self.db.rollback()

            if getattr(error.orig, "sqlstate", None) == "23505":
                raise DuplicateEventCodeError(
                    "An event with this code already exists."
                ) from error

            raise

        return event

    def delete_event(self, event_id: int) -> None:
        event = self.get_event(
            event_id,
            for_update=True,
        )

        try:
            self.events.delete(event)
            self.db.commit()

        except IntegrityError as error:
            self.db.rollback()

            if getattr(error.orig, "sqlstate", None) == "23503":
                raise EventDeletionError(
                    "Events with existing bookings cannot be deleted."
                ) from error

            raise
