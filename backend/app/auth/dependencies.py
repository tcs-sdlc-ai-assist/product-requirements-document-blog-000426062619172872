from bson import ObjectId
from fastapi import Depends, HTTPException, Request

from app.auth.jwt_handler import verify_token
from app.core.database import get_database


async def get_current_user(request: Request, db=Depends(get_database)) -> dict:
    """Extract and validate the JWT from the access_token cookie."""
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    payload = verify_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    user = await db["users"].find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    user["id"] = str(user.pop("_id"))
    user.pop("password_hash", None)
    return user


async def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    """Gate that requires the current user to have the admin role."""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user