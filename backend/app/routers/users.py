from fastapi import APIRouter, Depends

from app.auth.dependencies import require_admin
from app.core.database import get_database
from app.schemas.user import UserCreateRequest
from app.services.user_service import UserService

router = APIRouter(prefix="/api/v1/users", tags=["users"])


@router.get("/")
async def list_users(
    db=Depends(get_database),
    _admin: dict = Depends(require_admin),
):
    service = UserService(db)
    return await service.list_users()


@router.post("/", status_code=201)
async def create_user(
    data: UserCreateRequest,
    db=Depends(get_database),
    _admin: dict = Depends(require_admin),
):
    service = UserService(db)
    return await service.create_user(data, db)


@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    db=Depends(get_database),
    current_user: dict = Depends(require_admin),
):
    service = UserService(db)
    return await service.delete_user(user_id, current_user)