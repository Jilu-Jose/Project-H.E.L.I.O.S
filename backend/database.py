"""
H.E.L.I.O.S — Hazard Event Log for Ionospheric & Observable Surveillance
Async MongoDB connection manager using Motor driver.
Reads MONGO_URI and DB_NAME from .env file.
"""

import os
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from dotenv import load_dotenv

load_dotenv()

# Module-level singleton client (created once on first call)
_client: AsyncIOMotorClient | None = None


async def get_database() -> AsyncIOMotorDatabase:
    """
    Returns the MongoDB database instance.
    Creates the Motor client on first invocation (lazy singleton).
    """
    global _client

    if _client is None:
        mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        _client = AsyncIOMotorClient(mongo_uri)

    db_name = os.getenv("DB_NAME", "helios")
    return _client[db_name]


async def create_indexes() -> None:
    """
    Ensures required indexes exist on the events collection.
    Called once at application startup.
      - id: unique index (prevents duplicate events)
      - timestamp: sort/range query performance
    """
    db = await get_database()
    await db.events.create_index("id", unique=True)
    await db.events.create_index("timestamp")
    print("[H.E.L.I.O.S] ✅ MongoDB indexes ready on 'events' collection")
