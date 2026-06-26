from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import JSONResponse

from app.auth.dependencies import get_current_user
from app.auth.service import AuthService
from app.core.database import get_database
from app.schemas.auth import LoginRequest, RegisterRequest, UserPublic

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/register", status_code=201, response_model=UserPublic)
async def register(data: RegisterRequest, db=Depends(get_database)):
    service = AuthService(db)
    user = await service.register(data)
    return user


@router.post("/login", response_model=UserPublic)
async def login(data: LoginRequest, response: Response, db=Depends(get_database)):
    service = AuthService(db)
    result = await service.login(data)

    response.set_cookie(
        key="access_token",
        value=result["token"],
        httponly=True,
        secure=False,  # set True in production
        samesite="lax",
        path="/",
        max_age=86400,  # 24 hours
    )

    return result["user"]


@router.post("/logout", status_code=204)
async def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        path="/",
        httponly=True,
        secure=False,
        samesite="lax",
    )
    return Response(status_code=204)


@router.get("/me", response_model=UserPublic)
async def me(current_user: dict = Depends(get_current_user)):
    return current_user