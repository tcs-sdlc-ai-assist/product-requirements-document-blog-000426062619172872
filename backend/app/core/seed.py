import logging
from datetime import datetime, timezone

from passlib.context import CryptContext

logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def seed_database(db) -> None:
    """Idempotent seeder — upserts the admin user on every boot."""
    try:
        password_hash = pwd_context.hash("Admin123!")
        result = await db["users"].update_one(
            {"username": "admin"},
            {
                "$setOnInsert": {
                    "username": "admin",
                    "displayName": "Admin",
                    "password_hash": password_hash,
                    "role": "admin",
                    "isSeeded": True,
                    "createdAt": datetime.now(timezone.utc),
                }
            },
            upsert=True,
        )
        if result.upserted_id:
            logger.info("Seeded admin user")
        else:
            logger.info("Admin user already exists — skipped seed")
    except Exception:
        logger.exception("Seed failed; continuing startup")