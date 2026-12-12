from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.event import Event


def main() -> None:
    now = datetime.now(UTC)

    samples = [
        ("EVT001", "Technology Summit", "New Delhi", "conference", 10, "499.00", 150),
        ("EVT002", "Indie Music Festival", "Mumbai", "concert", 15, "999.00", 200),
        ("EVT003", "Cricket Championship", "Bengaluru", "sports", 20, "1499.00", 80),
        (
            "EVT004",
            "An Evening at the Theatre",
            "Chandigarh",
            "theatre",
            25,
            "599.00",
            40,
        ),
        (
            "EVT005",
            "AI and Innovation Conference",
            "Hyderabad",
            "conference",
            30,
            "799.00",
            120,
        ),
        ("EVT006", "Acoustic Live Sessions", "Pune", "concert", 12, "399.00", 8),
        ("EVT007", "Football Fan Fest", "Goa", "sports", 35, "699.00", 0),
        ("EVT008", "Stand-up Comedy Night", "Gurugram", "theatre", 18, "349.00", 60),
        ("EVT009", "Startup Networking Meetup", "Noida", "conference", 22, "0.00", 50),
    ]

    created = 0

    with SessionLocal() as db:
        for code, name, venue, category, days, price, seats in samples:
            existing = db.scalar(select(Event).where(Event.event_code == code))

            if existing is not None:
                continue

            db.add(
                Event(
                    event_code=code,
                    name=name,
                    venue=venue,
                    category=category,
                    starts_at=now + timedelta(days=days),
                    ticket_price=Decimal(price),
                    seats_available=seats,
                )
            )

            created += 1

        db.commit()

    print(f"Created {created} sample events.")


if __name__ == "__main__":
    main()
