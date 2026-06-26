"""User management schemas — admin-only user CRUD request/response models."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.auth import MongoModel


class UserCreateRequest(BaseModel):
    """Admin user-creation payload."""

    displayName: str = Field(..., min_length=1)
    username: str = Field(..., min_length=3, max_length=30)
    password: str = Field(..., min_length=6)
    role: Literal["admin", "viewer"]


class UserResponse(MongoModel):
    """User profile returned by admin user-management endpoints.

    Includes ``isSeeded`` and ``createdAt`` per the API contract.
    """

    displayName: str
    username: str
    role: str
    isSeeded: bool
    createdAt: datetime
