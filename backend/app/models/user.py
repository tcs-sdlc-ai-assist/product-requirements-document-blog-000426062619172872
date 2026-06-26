"""User document shape for MongoDB reads/writes.

This module describes the shape of documents in the `users` collection.
These are NOT Pydantic models — MongoDB returns plain dicts.
Pydantic validation happens at the API boundary via schemas.
"""

from __future__ import annotations

from datetime import datetime

from bson import ObjectId


class UserDocument:
    """Document shape for the `users` collection.

    This is a documentation-only class — actual MongoDB documents are
    plain dicts.  Use it as a reference for field names and types.
    """

    _id: ObjectId
    username: str
    displayName: str
    password_hash: str
    role: str  # "admin" | "viewer"
    isSeeded: bool
    createdAt: datetime
