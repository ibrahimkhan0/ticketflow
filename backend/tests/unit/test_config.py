import pytest

from app.core.config import Settings


@pytest.mark.unit
def test_default_application_name():
    settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://localhost/test",
        jwt_secret_key="test-secret-key",
    )

    assert settings.app_name == "TicketFlow"


@pytest.mark.unit
def test_default_jwt_algorithm():
    settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://localhost/test",
        jwt_secret_key="test-secret-key",
    )

    assert settings.jwt_algorithm == "HS256"


@pytest.mark.unit
def test_default_access_token_expiration():
    settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://localhost/test",
        jwt_secret_key="test-secret-key",
    )

    assert settings.access_token_expire_minutes == 60
