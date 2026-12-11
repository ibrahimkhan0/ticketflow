from decimal import Decimal
from typing import Annotated

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
)

PositiveCount = Annotated[
    int,
    Field(strict=True, ge=1, le=2_147_483_647),
]


class BookingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tickets: PositiveCount


class AddSeatsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    seats: PositiveCount


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: AwareDatetime
    status: str


class BookingHistoryResponse(BookingResponse):
    event_name: str
    event_venue: str
    event_starts_at: AwareDatetime
