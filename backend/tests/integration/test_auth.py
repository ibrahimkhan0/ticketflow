import pytest
from sqlalchemy import select

from app.core.security import decode_access_token, verify_password
from app.models.user import User

pytestmark = pytest.mark.integration

REGISTER_URL = "/api/auth/register"
LOGIN_URL = "/api/auth/login"

VALID_USER = {
    "email": "customer@example.com",
    "password": "SecurePassword123",
}


def test_user_can_register(client):
    response = client.post(REGISTER_URL, json=VALID_USER)

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == VALID_USER["email"]
    assert data["role"] == "user"
    assert "id" in data
    assert "password" not in data
    assert "password_hash" not in data


def test_registered_user_is_persisted(client, db_session):
    client.post(REGISTER_URL, json=VALID_USER)

    user = db_session.scalar(select(User).where(User.email == VALID_USER["email"]))

    assert user is not None
    assert user.role == "user"


def test_registration_stores_hashed_password(client, db_session):
    client.post(REGISTER_URL, json=VALID_USER)

    user = db_session.scalar(select(User).where(User.email == VALID_USER["email"]))

    assert user is not None
    assert user.password_hash != VALID_USER["password"]

    assert verify_password(
        VALID_USER["password"],
        user.password_hash,
    )


def test_duplicate_email_is_rejected(client):
    client.post(REGISTER_URL, json=VALID_USER)

    response = client.post(REGISTER_URL, json=VALID_USER)

    assert response.status_code == 409
    assert "detail" in response.json()


def test_duplicate_email_is_case_insensitive(client):
    client.post(REGISTER_URL, json=VALID_USER)

    response = client.post(
        REGISTER_URL,
        json={
            **VALID_USER,
            "email": "CUSTOMER@example.com",
        },
    )

    assert response.status_code == 409


def test_invalid_email_is_rejected(client):
    response = client.post(
        REGISTER_URL,
        json={
            **VALID_USER,
            "email": "invalid-email",
        },
    )

    assert response.status_code == 422


def test_short_password_is_rejected(client):
    response = client.post(
        REGISTER_URL,
        json={
            **VALID_USER,
            "password": "123",
        },
    )

    assert response.status_code == 422


@pytest.mark.parametrize("missing_field", ["email", "password"])
def test_missing_registration_field_is_rejected(client, missing_field):
    payload = VALID_USER.copy()
    payload.pop(missing_field)

    response = client.post(REGISTER_URL, json=payload)

    assert response.status_code == 422


def test_user_cannot_register_as_admin(client, db_session):
    response = client.post(
        REGISTER_URL,
        json={
            **VALID_USER,
            "role": "admin",
        },
    )

    assert response.status_code == 422

    user = db_session.scalar(select(User).where(User.email == VALID_USER["email"]))

    assert user is None


def test_registered_user_can_login(client):
    client.post(REGISTER_URL, json=VALID_USER)

    response = client.post(LOGIN_URL, json=VALID_USER)

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_token_contains_correct_user_id(client):
    registration = client.post(
        REGISTER_URL,
        json=VALID_USER,
    )

    user_id = registration.json()["id"]

    login = client.post(LOGIN_URL, json=VALID_USER)

    token = login.json()["access_token"]
    payload = decode_access_token(token)

    assert payload["sub"] == str(user_id)


def test_login_with_incorrect_password_is_rejected(client):
    client.post(REGISTER_URL, json=VALID_USER)

    response = client.post(
        LOGIN_URL,
        json={
            **VALID_USER,
            "password": "IncorrectPassword",
        },
    )

    assert response.status_code == 401


def test_login_with_unknown_email_is_rejected(client):
    response = client.post(LOGIN_URL, json=VALID_USER)

    assert response.status_code == 401


def test_login_with_invalid_email_is_rejected(client):
    response = client.post(
        LOGIN_URL,
        json={
            **VALID_USER,
            "email": "invalid-email",
        },
    )

    assert response.status_code == 422


def test_login_is_case_insensitive(client):
    client.post(REGISTER_URL, json=VALID_USER)

    response = client.post(
        LOGIN_URL,
        json={
            **VALID_USER,
            "email": "CUSTOMER@example.com",
        },
    )

    assert response.status_code == 200


def test_authenticated_user_can_view_profile(client, customer, user_headers):
    response = client.get(
        "/api/auth/me",
        headers=user_headers,
    )

    assert response.status_code == 200
    assert response.json() == {
        "id": customer.id,
        "email": customer.email,
        "role": "user",
    }


def test_admin_profile_returns_admin_role(client, administrator, admin_headers):
    response = client.get(
        "/api/auth/me",
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_profile_requires_authentication(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401
