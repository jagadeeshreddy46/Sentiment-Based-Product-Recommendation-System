from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import cast

from app.database import get_db
from app import models, schemas
from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

router = APIRouter(prefix="/auth", tags=["auth"])


# ---------------------------------------------------------------------------
# User Signup
# ---------------------------------------------------------------------------

@router.post(
    "/signup",
    response_model=schemas.TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    payload: schemas.SignupRequest,
    db: Session = Depends(get_db),
):
    email = payload.email.lower().strip()

    existing = (
        db.query(models.User)
        .filter(models.User.email == email)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # Public registration always creates a normal USER account.
    # Admin privileges must never be assigned through public signup.
    user = models.User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=models.UserRole.USER,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(
        {
            "sub": str(user.id),
            "role": user.role.value,
        }
    )

    return schemas.TokenResponse(
        access_token=token,
        user=schemas.UserOut.model_validate(user),
    )


# ---------------------------------------------------------------------------
# User Login
# ---------------------------------------------------------------------------

@router.post(
    "/login",
    response_model=schemas.TokenResponse,
)
def login(
    payload: schemas.LoginRequest,
    db: Session = Depends(get_db),
):
    email = payload.email.lower().strip()

    user = (
        db.query(models.User)
        .filter(models.User.email == email)
        .first()
    )

    if not user or not verify_password(
        payload.password,
        cast(str, user.password_hash),
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(
        {
            "sub": str(user.id),
            "role": user.role.value,
        }
    )

    return schemas.TokenResponse(
        access_token=token,
        user=schemas.UserOut.model_validate(user),
    )


# ---------------------------------------------------------------------------
# User Logout
# ---------------------------------------------------------------------------

@router.post(
    "/logout",
    response_model=schemas.MessageResponse,
)
def logout(
    current_user: models.User = Depends(get_current_user),
):
    # JWT logout is currently handled client-side by deleting the token.
    # A token blocklist can be implemented in a future update.

    return schemas.MessageResponse(
        message="Logged out successfully."
    )


# ---------------------------------------------------------------------------
# Current User Profile
# ---------------------------------------------------------------------------

@router.get(
    "/me",
    response_model=schemas.UserOut,
)
def get_me(
    current_user: models.User = Depends(get_current_user),
):
    return current_user