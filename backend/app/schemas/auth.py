"""Authentication schemas — request/response models for auth endpoints."""

from datetime import datetime
from typing import Annotated, Optional

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

# ---------------------------------------------------------------------------
# Shared base + ObjectId coercion
# ---------------------------------------------------------------------------

PyObjectId = Annotated[str, BeforeValidator(str)]


class MongoModel(BaseModel):
    """Base for every Pydantic model backed by a MongoDB document.

    Reads the document's ``_id`` (ObjectId) via ``validation_alias`` and
    emits ``id`` (string) via ``serialization_alias`` so no BSON key leaks
    to API clients.
    """

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: Optional[PyObjectId] = Field(
        default=None,
        validation_alias="_id",
        serialization_alias="id",
    )


# ---------------------------------------------------------------------------
# Auth request / response schemas
# ---------------------------------------------------------------------------

class RegisterRequest(BaseModel):
    """Self-registration payload."""

    displayName: str = Field(..., min_length=1)
    username: str = Field(..., min_length=3, max_length=30)
    password: str = Field(..., min_length=6)
    confirmPassword: str


class LoginRequest(BaseModel):
    """Login payload."""

    username: str
    password: str


class TokenResponse(BaseModel):
    """JWT token response (used internally; the cookie is the primary transport)."""

    access_token: str
    token_type: str = "bearer"


class UserPublic(MongoModel):
    """Public user profile returned by auth endpoints (register / login / me).

    Omits ``isSeeded`` and ``createdAt`` per the API contract canonical shapes.
    """

    displayName: str
    username: str
    role: str
    isSeeded: bool = False
    createdAt: datetime
