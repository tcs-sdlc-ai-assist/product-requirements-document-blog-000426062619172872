from fastapi import APIRouter, Depends, Query

from app.auth.dependencies import get_current_user
from app.core.database import get_database
from app.schemas.post import PostCreateRequest, PostUpdateRequest
from app.services.post_service import PostService

router = APIRouter(prefix="/api/v1/posts", tags=["posts"])


@router.get("/")
async def list_posts(
    limit: int = Query(default=0, ge=0, le=100),
    db=Depends(get_database),
):
    service = PostService(db)
    return await service.list_posts(limit=limit)


@router.get("/{post_id}")
async def get_post(
    post_id: str,
    db=Depends(get_database),
    _current_user: dict = Depends(get_current_user),
):
    service = PostService(db)
    return await service.get_post(post_id)


@router.post("/", status_code=201)
async def create_post(
    data: PostCreateRequest,
    db=Depends(get_database),
    current_user: dict = Depends(get_current_user),
):
    service = PostService(db)
    return await service.create_post(data, current_user)


@router.put("/{post_id}")
async def update_post(
    post_id: str,
    data: PostUpdateRequest,
    db=Depends(get_database),
    current_user: dict = Depends(get_current_user),
):
    service = PostService(db)
    return await service.update_post(post_id, data, current_user)


@router.delete("/{post_id}")
async def delete_post(
    post_id: str,
    db=Depends(get_database),
    current_user: dict = Depends(get_current_user),
):
    service = PostService(db)
    return await service.delete_post(post_id, current_user)