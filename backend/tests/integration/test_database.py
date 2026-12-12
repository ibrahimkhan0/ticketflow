import pytest
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import SessionLocal, engine, get_db


@pytest.mark.integration
def test_database_connection():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))

        assert result.scalar_one() == 1


@pytest.mark.integration
def test_session_factory_creates_session():
    with SessionLocal() as session:
        assert isinstance(session, Session)


@pytest.mark.integration
def test_get_db_provides_session():
    dependency = get_db()

    try:
        session = next(dependency)

        assert isinstance(session, Session)
        assert session.execute(text("SELECT 1")).scalar_one() == 1
    finally:
        dependency.close()


@pytest.mark.integration
def test_get_db_dependency_finishes():
    dependency = get_db()

    next(dependency)

    with pytest.raises(StopIteration):
        next(dependency)
