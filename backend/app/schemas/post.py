"""Post schemas — request/response models for blog-post endpoints."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.auth import MongoModel, PyObjectId


class PostCreateRequest(BaseModel):
    """Create-post payload."""

    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=50000)


class PostUpdateRequest(BaseModel):
    """Update-post payload."""

    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=50000)


class PostResponse(MongoModel):
    """Post returned by all post endpoints."""

    title: str
    content: str
    authorId: PyObjectId
    authorName: str
    createdAt: datetime
    updatedAt: datetime


class DeleteResponse(BaseModel):
    """Generic delete-confirmation response."""

    message: str
