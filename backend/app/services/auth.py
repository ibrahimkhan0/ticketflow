from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest


class DuplicateEmailError(Exception):
    pass


class InvalidCredentialsError(Exception):
    pass


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)

    def register(self, data: RegisterRequest) -> User:
        email = data.email.lower()

        if self.users.get_by_email(email):
            raise DuplicateEmailError("Email already registered.")

        password_hash = hash_password(data.password)

        try:
            user = self.users.create(
                email=email,
                password_hash=password_hash,
            )

            self.db.commit()

        except IntegrityError:
            self.db.rollback()
            raise DuplicateEmailError("Email already registered.") from None

        return user

    def login(self, data: LoginRequest) -> str:
        email = data.email.lower()

        user = self.users.get_by_email(email)

        if user is None or not verify_password(
            data.password,
            user.password_hash,
        ):
            raise InvalidCredentialsError("Invalid email or password.")

        return create_access_token(subject=str(user.id))
