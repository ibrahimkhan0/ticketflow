from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
import pytest
from app.api.dependencies import get_current_user, require_admin
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.user import User

pytestmark = pytest.mark.integration

settings = Settings()


@pytest.fixture
def auth_client(db_session):
    test_app = FastAPI()

    @test_app.get("/protected")
    def protected(
        user: Annotated[User, Depends(get_current_user)],
    ):
        return {"id": user.id, "role": user.role}

    @test_app.get("/admin")
    def admin(
        user: Annotated[User, Depends(require_admin)],
    ):
        return {"id": user.id, "role": user.role}

    def override_get_db():
        yield db_session

    test_app.dependency_overrides[get_db] = override_get_db

    with TestClient(test_app) as client:
        yield client


@pytest.fixture
def regular_user(db_session):
    user = User(
        email="user@example.com",
        password_hash="unused-test-hash",
        role="user",
    )

    db_session.add(user)
    db_session.commit()

    return user


@pytest.fixture
def admin_user(db_session):
    user = User(
        email="admin@example.com",
        password_hash="unused-test-hash",
        role="admin",
    )

    db_session.add(user)
    db_session.commit()

    return user


def authorization_header(user_id):
    token = create_access_token(subject=str(user_id))

    return {"Authorization": f"Bearer {token}"}


def test_missing_token_is_rejected(auth_client):
    response = auth_client.get("/protected")

    assert response.status_code == 401


def test_invalid_token_is_rejected(auth_client):
    response = auth_client.get(
        "/protected",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401


def test_expired_token_is_rejected(auth_client):
    token = jwt.encode(
        {
            "sub": "1",
            "exp": datetime.now(UTC) - timedelta(minutes=1),
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    response = auth_client.get(
        "/protected",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401


def test_valid_token_authenticates_user(auth_client, regular_user):
    response = auth_client.get(
        "/protected",
        headers=authorization_header(regular_user.id),
    )

    assert response.status_code == 200
    assert response.json()["id"] == regular_user.id


def test_nonexistent_user_is_rejected(auth_client):
    response = auth_client.get(
        "/protected",
        headers=authorization_header(999999),
    )

    assert response.status_code == 401


def test_invalid_token_subject_is_rejected(auth_client):
    token = create_access_token(subject="invalid-user-id")

    response = auth_client.get(
        "/protected",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401


def test_regular_user_cannot_access_admin_endpoint(auth_client, regular_user):
    response = auth_client.get(
        "/admin",
        headers=authorization_header(regular_user.id),
    )

    assert response.status_code == 403


def test_admin_can_access_admin_endpoint(auth_client, admin_user):
    response = auth_client.get(
        "/admin",
        headers=authorization_header(admin_user.id),
    )

    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_admin_can_access_protected_endpoint(auth_client, admin_user):
    response = auth_client.get(
        "/protected",
        headers=authorization_header(admin_user.id),
    )

    assert response.status_code == 200


def test_unauthenticated_admin_request_is_rejected(
    auth_client,
):
    response = auth_client.get("/admin")

    assert response.status_code == 401


def test_forged_admin_claim_does_not_grant_access(auth_client, regular_user):
    token = jwt.encode(
        {
            "sub": str(regular_user.id),
            "role": "admin",
            "exp": datetime.now(UTC) + timedelta(minutes=5),
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    response = auth_client.get(
        "/admin",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403
