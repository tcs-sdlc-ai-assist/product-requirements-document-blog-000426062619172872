from datetime import datetime, timezone

from fastapi import HTTPException

from app.auth.password import hash_password
from app.repositories.user_repository import UserRepository


class UserService:
    def __init__(self, db):
        self.repo = UserRepository(db)

    async def list_users(self) -> list[dict]:
        users = await self.repo.find_all()
        return [
            {
                "id": str(u.pop("_id")),
                "displayName": u["displayName"],
                "username": u["username"],
                "role": u["role"],
                "isSeeded": u.get("isSeeded", False),
                "createdAt": u["createdAt"].isoformat(),
            }
            for u in users
        ]

    async def create_user(self, data, db) -> dict:
        existing = await self.repo.find_by_username(data.username)
        if existing:
            raise HTTPException(status_code=409, detail="Username already taken")

        hashed = await hash_password(data.password)
        user_doc = {
            "username": data.username,
            "displayName": data.displayName,
            "password_hash": hashed,
            "role": data.role,
            "isSeeded": False,
            "createdAt": datetime.now(timezone.utc),
        }
        created = await self.repo.create(user_doc)
        if not created:
            raise HTTPException(status_code=409, detail="Username already taken")

        return {
            "id": str(created["_id"]),
            "displayName": created["displayName"],
            "username": created["username"],
            "role": created["role"],
            "isSeeded": created.get("isSeeded", False),
            "createdAt": created["createdAt"].isoformat(),
        }

    async def delete_user(self, user_id: str, current_user: dict) -> dict:
        if user_id == current_user.get("id"):
            raise HTTPException(status_code=403, detail="Cannot delete your own account")

        user = await self.repo.find_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if user.get("isSeeded"):
            raise HTTPException(status_code=403, detail="Cannot delete the seeded admin account")

        await self.repo.delete(user_id)
        return {"message": "User deleted successfully"}