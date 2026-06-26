"""Post document shape for MongoDB reads/writes.

This module describes the shape of documents in the `posts` collection.
These are NOT Pydantic models — MongoDB returns plain dicts.
Pydantic validation happens at the API boundary via schemas.
"""

from __future__ import annotations

from datetime import datetime

from bson import ObjectId


class PostDocument:
    """Document shape for the `posts` collection.

    This is a documentation-only class — actual MongoDB documents are
    plain dicts.  Use it as a reference for field names and types.
    """

    _id: ObjectId
    title: str
    content: str
    authorId: ObjectId
    authorName: str
    createdAt: datetime
    updatedAt: datetime
