"""Password hashing and verification utilities.

Uses bcrypt via passlib's ``CryptContext``.  Hashing and verification are
CPU-bound, so they are offloaded to a thread pool via ``asyncio.to_thread``
to avoid blocking the event loop.
"""

import asyncio

from passlib.context import CryptContext

_bcrypt_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def hash_password(password: str) -> str:
    """Hash a plain-text password with bcrypt.

    Returns the hash string.  Offloaded to a thread pool because bcrypt is
    CPU-intensive.
    """
    return await asyncio.to_thread(_bcrypt_context.hash, password)


async def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against a bcrypt hash.

    Returns ``True`` if the password matches.  Offloaded to a thread pool
    because bcrypt is CPU-intensive.
    """
    return await asyncio.to_thread(
        _bcrypt_context.verify, plain_password, hashed_password
    )
