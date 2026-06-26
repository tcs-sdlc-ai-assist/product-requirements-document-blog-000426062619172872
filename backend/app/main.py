import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo import AsyncMongoClient

from app.core.config import settings
from app.core.database import create_indexes, mongo
from app.core.seed import seed_database
from app.routers import auth, posts, stats, users

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    mongo.client = AsyncMongoClient(settings.MONGODB_URI)
    db = mongo.client.get_database(settings.DB_NAME)
    app.state.db = db

    await create_indexes(db)

    if settings.SEED_ON_STARTUP:
        await seed_database(db)

    logger.info("Application startup complete")
    yield
    # Shutdown
    if mongo.client:
        mongo.client.close()
    logger.info("Application shutdown complete")


app = FastAPI(
    title="Blog Platform API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(posts.router)
app.include_router(stats.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error"},
    )