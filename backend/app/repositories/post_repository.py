from datetime import datetime, timezone

from bson import ObjectId


class PostRepository:
    def __init__(self, db):
        self.db = db
        self.collection = db["posts"]

    async def find_all(self, limit: int = 0) -> list[dict]:
        cursor = self.collection.find().sort("createdAt", -1)
        if limit > 0:
            cursor = cursor.limit(limit)
        return await cursor.to_list(length=None)

    async def find_by_id(self, post_id: str) -> dict | None:
        try:
            oid = ObjectId(post_id)
        except Exception:
            return None
        return await self.collection.find_one({"_id": oid})

    async def create(self, post_doc: dict) -> dict:
        post_doc["createdAt"] = datetime.now(timezone.utc)
        post_doc["updatedAt"] = post_doc["createdAt"]
        result = await self.collection.insert_one(post_doc)
        post_doc["_id"] = result.inserted_id
        return post_doc

    async def update(self, post_id: str, update_data: dict) -> dict | None:
        try:
            oid = ObjectId(post_id)
        except Exception:
            return None
        update_data["updatedAt"] = datetime.now(timezone.utc)
        return await self.collection.find_one_and_update(
            {"_id": oid},
            {"$set": update_data},
            return_document=True,
        )

    async def delete(self, post_id: str) -> bool:
        try:
            oid = ObjectId(post_id)
        except Exception:
            return False
        result = await self.collection.delete_one({"_id": oid})
        return result.deleted_count > 0

    async def count_all(self) -> int:
        return await self.collection.count_documents({})