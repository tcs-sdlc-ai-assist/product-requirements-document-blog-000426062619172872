"""JWT creation and verification utilities.

Uses python-jose (``jose.jwt``) with HS256 signing.
"""

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from jose import JWTError, jwt

from app.core.config import settings


def create_access_token(data: dict) -> str:
    """Create a signed JWT with the supplied claims.

    The ``data`` dict should contain at least ``sub`` (user id as string),
    ``username``, and ``role``.  ``exp`` and ``iat`` are added automatically.
    """
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        **data,
        "exp": expire,
        "iat": now,
    }
    return jwt.encode(payload, settings.AUTH_SECRET, algorithm="HS256")


def verify_token(token: str) -> dict:
    """Decode and validate a JWT.

    Returns the payload dict on success.  Raises ``HTTPException(401)`` on
    any error (expired, invalid signature, malformed token, etc.).
    """
    try:
        payload: dict = jwt.decode(
            token,
            settings.AUTH_SECRET,
            algorithms=["HS256"],
        )
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
