from datetime import UTC, datetime, timedelta

import jwt
import pytest
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)

from app.core.config import Settings

settings = Settings()


@pytest.mark.unit
def test_password_is_hashed():
    password = "SecurePassword123"

    hashed = hash_password(password)

    assert hashed != password
    assert hashed.startswith("$argon2")


@pytest.mark.unit
def test_correct_password_is_verified():
    password = "SecurePassword123"

    hashed = hash_password(password)

    assert verify_password(password, hashed) is True


@pytest.mark.unit
def test_incorrect_password_is_rejected():
    hashed = hash_password("SecurePassword123")

    assert verify_password("WrongPassword", hashed) is False


@pytest.mark.unit
def test_same_password_produces_different_hashes():
    password = "SecurePassword123"

    assert hash_password(password) != hash_password(password)


@pytest.mark.unit
def test_access_token_contains_user_id():
    token = create_access_token(subject="1")

    payload = decode_access_token(token)

    assert payload["sub"] == "1"


@pytest.mark.unit
def test_access_token_contains_expiration():
    token = create_access_token(subject="1")

    payload = decode_access_token(token)

    assert payload["exp"] > datetime.now(UTC).timestamp()


@pytest.mark.unit
def test_expired_token_is_rejected():
    token = jwt.encode(
        {
            "sub": "1",
            "exp": datetime.now(UTC) - timedelta(minutes=1),
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    with pytest.raises(jwt.ExpiredSignatureError):
        decode_access_token(token)


@pytest.mark.unit
def test_invalid_token_is_rejected():
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token("invalid-token")


@pytest.mark.unit
def test_token_signed_with_wrong_secret_is_rejected():
    token = jwt.encode(
        {
            "sub": "1",
            "exp": datetime.now(UTC) + timedelta(minutes=5),
        },
        "different-secret-key-that-is-not-valid",
        algorithm=settings.jwt_algorithm,
    )

    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(token)
