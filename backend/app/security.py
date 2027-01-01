import os
from datetime import datetime, timedelta, timezone
from typing import Optional, cast

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.database import get_db
from app import models


# ---------------------------------------------------------------------------
# Environment Configuration
# ---------------------------------------------------------------------------

load_dotenv()

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
SECRET_KEY = os.getenv("JWT_SECRET_KEY")

# A predictable key is permitted only for local development. Production must set a secret.
if not SECRET_KEY and ENVIRONMENT not in {"production", "prod"}:
    SECRET_KEY = "sentimentai-local-development-secret-change-before-deployment-2026"
if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is required in production. Configure it in the service environment.")

SECRET_KEY = cast(str, SECRET_KEY)

if len(SECRET_KEY) < 32:
    raise RuntimeError(
        "JWT_SECRET_KEY must contain at least 32 characters."
    )

ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("JWT_EXPIRE_MINUTES", "1440")
)

if ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError("JWT_EXPIRE_MINUTES must be a positive integer.")


# ---------------------------------------------------------------------------
# Password Configuration
# ---------------------------------------------------------------------------

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


# ---------------------------------------------------------------------------
# HTTP Bearer Authentication
# ---------------------------------------------------------------------------

bearer_scheme = HTTPBearer(
    auto_error=False,
    scheme_name="BearerAuth",
)


# ---------------------------------------------------------------------------
# Password Hashing
# ---------------------------------------------------------------------------

def hash_password(plain_password: str) -> str:
    return pwd_context.hash(plain_password)


def verify_password(
    plain_password: str,
    password_hash: str,
) -> bool:
    return pwd_context.verify(plain_password, password_hash)


# ---------------------------------------------------------------------------
# JWT Token Creation
# ---------------------------------------------------------------------------

def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None,
) -> str:

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        cast(str, SECRET_KEY),
        algorithm=ALGORITHM,
    )


# ---------------------------------------------------------------------------
# JWT Token Decoding
# ---------------------------------------------------------------------------

def decode_access_token(token: str) -> dict:

    return jwt.decode(
        token,
        cast(str, SECRET_KEY),
        algorithms=[ALGORITHM],
    )


# ---------------------------------------------------------------------------
# Authentication Exception
# ---------------------------------------------------------------------------

credentials_exception = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials.",
    headers={"WWW-Authenticate": "Bearer"},
)


# ---------------------------------------------------------------------------
# Get Current Authenticated User
# ---------------------------------------------------------------------------

def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(
        bearer_scheme
    ),
    db: Session = Depends(get_db),
) -> models.User:

    if credentials is None:
        raise credentials_exception

    if credentials.scheme.lower() != "bearer":
        raise credentials_exception

    try:
        payload = decode_access_token(credentials.credentials)

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    user = (
        db.query(models.User)
        .filter(models.User.id == user_id)
        .first()
    )

    if user is None:
        raise credentials_exception

    return user


# ---------------------------------------------------------------------------
# Admin Authorization
# ---------------------------------------------------------------------------

def require_admin(
    current_user: models.User = Depends(get_current_user),
) -> models.User:

    if current_user.role is not models.UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: admin privileges required.",
        )

    return current_user