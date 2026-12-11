from typing import Annotated

from fastapi import (
    APIRouter,
    HTTPException,
    Path,
    Query,
    Response,
    status,
)

from app.api.dependencies import (
    AdminUser,
    CurrentUser,
    DatabaseSession,
)
from app.schemas.event import (
    EventCreate,
    EventResponse,
    EventSearch,
    EventUpdate,
)
from app.services.event import (
    DuplicateEventCodeError,
    EventDeletionError,
    EventNotFoundError,
    EventService,
)

router = APIRouter(
    prefix="/api/events",
    tags=["Events"],
)

EventId = Annotated[
    int,
    Path(ge=1, le=2_147_483_647),
]


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_event(
    data: EventCreate,
    db: DatabaseSession,
    admin: AdminUser,
):
    try:
        return EventService(db).create_event(data)

    except DuplicateEventCodeError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.get(
    "",
    response_model=list[EventResponse],
)
def list_events(
    db: DatabaseSession,
    user: CurrentUser,
):
    return EventService(db).list_events()


@router.get(
    "/search",
    response_model=list[EventResponse],
)
def search_events(
    filters: Annotated[EventSearch, Query()],
    db: DatabaseSession,
    user: CurrentUser,
):
    return EventService(db).search_events(filters)


@router.put(
    "/{event_id}",
    response_model=EventResponse,
)
def update_event(
    event_id: EventId,
    data: EventUpdate,
    db: DatabaseSession,
    admin: AdminUser,
):
    try:
        return EventService(db).update_event(
            event_id,
            data,
        )

    except EventNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except DuplicateEventCodeError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_event(
    event_id: EventId,
    db: DatabaseSession,
    admin: AdminUser,
):
    try:
        EventService(db).delete_event(event_id)

    except EventNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except EventDeletionError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)
