from pymongo import ASCENDING, DESCENDING, IndexModel
from pymongo import AsyncMongoClient
from pymongo.errors import OperationFailure

from app.core.config import settings


class _DB:
    client: AsyncMongoClient | None = None


mongo = _DB()


def get_database():
    if mongo.client is None:
        raise RuntimeError("Mongo client not initialized")
    return mongo.client.get_database(settings.DB_NAME)


async def create_indexes(db):
    # Users: unique case-insensitive username index
    try:
        await db["users"].create_index(
            "username",
            unique=True,
            collation={"locale": "en", "strength": 2},
        )
    except OperationFailure as e:
        if e.code in (85, 86):
            await db["users"].drop_index("username_1")
            await db["users"].create_index(
                "username",
                unique=True,
                collation={"locale": "en", "strength": 2},
            )
        else:
            raise

    # Posts: compound index on authorId + createdAt
    try:
        await db["posts"].create_indexes([
            IndexModel([("authorId", ASCENDING), ("createdAt", DESCENDING)]),
        ])
    except OperationFailure as e:
        if e.code in (85, 86):
            await db["posts"].drop_index("authorId_1_createdAt_-1")
            await db["posts"].create_indexes([
                IndexModel([("authorId", ASCENDING), ("createdAt", DESCENDING)]),
            ])
        else:
            raise
