import pytest
from sqlalchemy import select, text

from app.models.user import User


@pytest.mark.integration
def test_session_uses_isolated_database(db_session):
    result = db_session.execute(text("SELECT current_database()")).scalar_one()

    assert result == "ticketflow_test"


@pytest.mark.integration
def test_session_can_persist_user(db_session):
    user = User(
        email="fixture@example.com",
        password_hash="test-password-hash",
        role="user",
    )

    db_session.add(user)
    db_session.commit()

    saved_user = db_session.scalar(
        select(User).where(User.email == "fixture@example.com")
    )

    assert saved_user is not None
    assert saved_user.email == "fixture@example.com"
    assert saved_user.role == "user"


@pytest.mark.integration
@pytest.mark.parametrize("attempt", [1, 2])
def test_database_is_clean_between_tests(db_session, attempt):
    assert db_session.scalar(select(User)) is None

    user = User(
        email="isolation@example.com",
        password_hash="test-password-hash",
    )

    db_session.add(user)
    db_session.commit()

    assert user.id == 1


@pytest.mark.integration
def test_client_fixture_can_access_api(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
