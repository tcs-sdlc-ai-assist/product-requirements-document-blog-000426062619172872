from bson import ObjectId
from pymongo.errors import DuplicateKeyError


class UserRepository:
    def __init__(self, db):
        self.db = db
        self.collection = db["users"]

    async def find_by_username(self, username: str) -> dict | None:
        return await self.collection.find_one(
            {"username": username},
            collation={"locale": "en", "strength": 2},
        )

    async def find_by_id(self, user_id: str) -> dict | None:
        try:
            oid = ObjectId(user_id)
        except Exception:
            return None
        return await self.collection.find_one({"_id": oid})

    async def find_all(self) -> list[dict]:
        cursor = self.collection.find().sort("createdAt", -1)
        return await cursor.to_list(length=None)

    async def create(self, user_doc: dict) -> dict | None:
        try:
            result = await self.collection.insert_one(user_doc)
            user_doc["_id"] = result.inserted_id
            return user_doc
        except DuplicateKeyError:
            return None

    async def delete(self, user_id: str) -> bool:
        try:
            oid = ObjectId(user_id)
        except Exception:
            return False
        result = await self.collection.delete_one({"_id": oid})
        return result.deleted_count > 0

    async def count_all(self) -> int:
        return await self.collection.count_documents({})

    async def count_by_role(self, role: str) -> int:
        return await self.collection.count_documents({"role": role})
