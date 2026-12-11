from decimal import Decimal
from typing import Annotated, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    model_validator,
)

EventCode = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=50,
    ),
]

EventText = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=255,
    ),
]

Category = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=100,
    ),
]

TicketPrice = Annotated[
    Decimal,
    Field(ge=0, max_digits=12, decimal_places=2),
]

SeatCount = Annotated[
    int,
    Field(strict=True, ge=0, le=2_147_483_647),
]


class EventDetails(BaseModel):
    model_config = ConfigDict(extra="forbid")

    event_code: EventCode
    name: EventText
    venue: EventText
    category: Category
    starts_at: AwareDatetime
    ticket_price: TicketPrice


class EventCreate(EventDetails):
    seats_available: SeatCount


class EventUpdate(EventDetails):
    pass


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    starts_at: AwareDatetime
    ticket_price: Decimal
    seats_available: int


class EventSearch(BaseModel):
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: AwareDatetime | None = None
    end_date: AwareDatetime | None = None
    min_price: TicketPrice | None = None
    max_price: TicketPrice | None = None

    @model_validator(mode="after")
    def validate_ranges(self) -> Self:
        if (
            self.min_price is not None
            and self.max_price is not None
            and self.min_price > self.max_price
        ):
            raise ValueError("Minimum price cannot exceed maximum price.")

        if (
            self.start_date is not None
            and self.end_date is not None
            and self.start_date > self.end_date
        ):
            raise ValueError("Start date cannot be after end date.")

        return self
