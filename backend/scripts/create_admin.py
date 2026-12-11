from getpass import getpass

from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.auth import RegisterRequest


def main() -> None:
    email = input("Admin email: ").strip()
    password = getpass("Admin password: ")
    confirmation = getpass("Confirm password: ")

    if password != confirmation:
        print("Passwords do not match.")
        return

    try:
        data = RegisterRequest(
            email=email,
            password=password,
        )
    except ValidationError:
        print("Enter a valid email and a password of 8-128 characters.")
        return

    email = data.email.lower()

    with SessionLocal() as db:
        repository = UserRepository(db)

        if repository.get_by_email(email):
            print("A user with this email already exists.")
            return

        admin = User(
            email=email,
            password_hash=hash_password(data.password),
            role="admin",
        )

        db.add(admin)

        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            print("Unable to create admin account.")
            return

        print(f"Admin account created successfully: {email}")


if __name__ == "__main__":
    main()
