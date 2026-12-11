from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.core.config import Settings
from app.core.security import create_access_token
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Booking, Event, User

settings = Settings()
registered_models = (User, Event, Booking)


@pytest.fixture(scope="session")
def test_engine():
    database_url = settings.test_database_url

    if not database_url:
        raise RuntimeError("TEST_DATABASE_URL must be configured.")

    if make_url(database_url).database != "ticketflow_test":
        raise RuntimeError("Tests must use the ticketflow_test database.")

    engine = create_engine(
        database_url,
        pool_pre_ping=True,
    )

    Base.metadata.create_all(bind=engine)

    yield engine

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine):
    session_factory = sessionmaker(
        bind=test_engine,
        autoflush=False,
        expire_on_commit=False,
    )

    with session_factory() as session:
        yield session

    with test_engine.begin() as connection:
        connection.execute(
            text("TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE")
        )


@pytest.fixture
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)


@pytest.fixture
def customer(db_session):
    user = User(
        email="customer@example.com",
        password_hash="unused-test-hash",
        role="user",
    )

    db_session.add(user)
    db_session.commit()

    return user


@pytest.fixture
def administrator(db_session):
    user = User(
        email="admin@example.com",
        password_hash="unused-test-hash",
        role="admin",
    )

    db_session.add(user)
    db_session.commit()

    return user


@pytest.fixture
def user_headers(customer):
    token = create_access_token(subject=str(customer.id))

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(administrator):
    token = create_access_token(subject=str(administrator.id))

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def bookable_event(db_session):
    event = Event(
        event_code="BOOK001",
        name="Technology Summit",
        venue="Delhi",
        category="conference",
        starts_at=datetime.now(UTC) + timedelta(days=30),
        ticket_price=Decimal("499.00"),
        seats_available=100,
    )

    db_session.add(event)
    db_session.commit()

    return event


@pytest.fixture
def confirmed_booking(db_session, customer, bookable_event):
    booking = Booking(
        user_id=customer.id,
        event_id=bookable_event.id,
        tickets=3,
        total_price=Decimal("1497.00"),
        status="confirmed",
    )

    bookable_event.seats_available -= 3

    db_session.add(booking)
    db_session.commit()

    return booking


@pytest.fixture
def another_customer(db_session):
    user = User(
        email="another@example.com",
        password_hash="unused-test-hash",
        role="user",
    )

    db_session.add(user)
    db_session.commit()

    return user


@pytest.fixture
def another_user_headers(another_customer):
    token = create_access_token(subject=str(another_customer.id))

    return {"Authorization": f"Bearer {token}"}
