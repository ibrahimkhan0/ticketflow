from typing import Annotated

from fastapi import (
    APIRouter,
    HTTPException,
    Path,
    status,
)

from app.api.dependencies import (
    AdminUser,
    CurrentUser,
    DatabaseSession,
)
from app.schemas.booking import (
    AddSeatsRequest,
    BookingCreate,
    BookingHistoryResponse,
    BookingResponse,
)
from app.schemas.event import EventResponse
from app.services.booking import (
    BookingConflictError,
    BookingNotFoundError,
    BookingOwnershipError,
    BookingService,
    InventoryConflictError,
)
from app.services.event import EventNotFoundError

router = APIRouter(
    prefix="/api",
    tags=["Bookings"],
)

ResourceId = Annotated[
    int,
    Path(ge=1, le=2_147_483_647),
]


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_tickets(
    event_id: ResourceId,
    data: BookingCreate,
    db: DatabaseSession,
    user: CurrentUser,
):
    try:
        return BookingService(db).book_tickets(
            event_id=event_id,
            user_id=user.id,
            tickets=data.tickets,
        )

    except EventNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except BookingConflictError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.post(
    "/events/{event_id}/add-seats",
    response_model=EventResponse,
)
def add_seats(
    event_id: ResourceId,
    data: AddSeatsRequest,
    db: DatabaseSession,
    admin: AdminUser,
):
    try:
        return BookingService(db).add_seats(
            event_id=event_id,
            seats=data.seats,
        )

    except EventNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except InventoryConflictError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.get(
    "/bookings/me",
    response_model=list[BookingHistoryResponse],
)
def my_bookings(
    db: DatabaseSession,
    user: CurrentUser,
):
    return BookingService(db).list_bookings(user_id=user.id)


@router.post(
    "/bookings/{booking_id}/cancel",
    response_model=BookingResponse,
)
def cancel_booking(
    booking_id: ResourceId,
    db: DatabaseSession,
    user: CurrentUser,
):
    try:
        return BookingService(db).cancel_booking(
            booking_id=booking_id,
            user_id=user.id,
        )

    except (BookingNotFoundError, EventNotFoundError) as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except BookingOwnershipError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        ) from error

    except (BookingConflictError, InventoryConflictError) as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error
