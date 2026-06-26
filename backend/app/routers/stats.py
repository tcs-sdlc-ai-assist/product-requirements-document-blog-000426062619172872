from fastapi import APIRouter, Depends

from app.auth.dependencies import require_admin
from app.core.database import get_database
from app.services.post_service import PostService

router = APIRouter(prefix="/api/v1/stats", tags=["stats"])


@router.get("/")
async def get_stats(
    db=Depends(get_database),
    _admin: dict = Depends(require_admin),
):
    service = PostService(db)
    return await service.get_stats()