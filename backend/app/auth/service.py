from datetime import datetime, timezone

from fastapi import HTTPException

from app.auth.jwt_handler import create_access_token
from app.auth.password import hash_password, verify_password
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest


class AuthService:
    def __init__(self, db):
        self.db = db
        self.user_repo = UserRepository(db)

    async def register(self, data: RegisterRequest) -> dict:
        if data.password != data.confirmPassword:
            raise HTTPException(status_code=400, detail="Passwords do not match")

        existing = await self.user_repo.find_by_username(data.username)
        if existing:
            raise HTTPException(status_code=409, detail="Username already taken")

        hashed = await hash_password(data.password)
        user_doc = {
            "username": data.username,
            "displayName": data.displayName,
            "password_hash": hashed,
            "role": "viewer",
            "isSeeded": False,
            "createdAt": datetime.now(timezone.utc),
        }
        result = await self.user_repo.create(user_doc)
        if result is None:
            raise HTTPException(status_code=409, detail="Username already taken")
        user_doc = result

        return {
            "id": str(user_doc["_id"]),
            "displayName": user_doc["displayName"],
            "username": user_doc["username"],
            "role": user_doc["role"],
            "isSeeded": user_doc["isSeeded"],
            "createdAt": user_doc["createdAt"].isoformat(),
        }

    async def login(self, data: LoginRequest) -> dict:
        user = await self.user_repo.find_by_username(data.username)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid username or password")

        if not await verify_password(data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid username or password")

        token = create_access_token(
            data={
                "sub": str(user["_id"]),
                "username": user["username"],
                "role": user["role"],
            }
        )

        return {
            "user": {
                "id": str(user["_id"]),
                "displayName": user["displayName"],
                "username": user["username"],
                "role": user["role"],
                "isSeeded": user.get("isSeeded", False),
                "createdAt": user["createdAt"].isoformat(),
            },
            "token": token,
        }