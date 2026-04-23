"""
H.E.L.I.O.S — Hazard Event Log for Ionospheric & Observable Surveillance
FastAPI application entry point.

Endpoints:
  POST   /events          — Ingest a new disaster event (duplicate-safe)
  GET    /events          — All events, latest first
  GET    /events/active   — Events from the last 24 hours
  GET    /events/{id}     — Single event by ID
  DELETE /events          — Delete ALL events (reset)
  GET    /n8n/status      — Last n8n ingestion log
  GET    /health          — Health check
"""

import os
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import DuplicateKeyError

from database import create_indexes, get_database
from models import EventModel

load_dotenv()

# ─────────────────────────────────────────────────────────────
# App initialisation
# ─────────────────────────────────────────────────────────────
app = FastAPI(
    title="H.E.L.I.O.S",
    description="Hazard Event Log for Ionospheric & Observable Surveillance",
    version="1.0.0",
)

# CORS — allow Vite dev server and any localhost origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────────────────────
# Startup
# ─────────────────────────────────────────────────────────────
# In-memory log for n8n ingestion status
_n8n_log: dict = {
    "last_trigger": None,
    "last_count": 0,
    "last_source": None,
    "total_ingested": 0,
    "status": "never_triggered",
}


@app.on_event("startup")
async def on_startup():
    await create_indexes()
    print("[H.E.L.I.O.S] 🚀 API server is online")


# ─────────────────────────────────────────────────────────────
# Health
# ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "online",
        "service": "H.E.L.I.O.S",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ─────────────────────────────────────────────────────────────
# POST /events — Ingest a new event
# ─────────────────────────────────────────────────────────────
@app.post("/events", status_code=status.HTTP_201_CREATED, tags=["Events"])
async def create_event(event: EventModel, request: Request):
    """
    Insert a new disaster event.
    Returns 409 if an event with the same `id` already exists.
    Also updates the n8n ingestion log.
    """
    db = await get_database()
    event_dict = event.model_dump()

    try:
        await db.events.insert_one(event_dict)

        # Update n8n ingestion log
        _n8n_log["last_trigger"] = datetime.now(timezone.utc).isoformat()
        _n8n_log["last_count"] = (_n8n_log.get("last_count") or 0) + 1
        _n8n_log["last_source"] = request.client.host if request.client else "unknown"
        _n8n_log["total_ingested"] = (_n8n_log.get("total_ingested") or 0) + 1
        _n8n_log["status"] = "success"

        return {"message": "Event ingested successfully", "id": event.id}

    except DuplicateKeyError:
        _n8n_log["status"] = "duplicate_skipped"
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Event with id '{event.id}' already exists. Skipping duplicate.",
        )
    except Exception as exc:
        _n8n_log["status"] = f"error: {str(exc)}"
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(exc)}",
        )


# ─────────────────────────────────────────────────────────────
# GET /events — All events, newest first
# ─────────────────────────────────────────────────────────────
@app.get("/events", response_model=List[EventModel], tags=["Events"])
async def get_all_events():
    """Return all stored disaster events sorted by timestamp descending."""
    db = await get_database()
    cursor = db.events.find({}, {"_id": 0}).sort("timestamp", -1)
    events = await cursor.to_list(length=2000)
    return events


# ─────────────────────────────────────────────────────────────
# GET /events/active — Last 24 hours
# ─────────────────────────────────────────────────────────────
@app.get("/events/active", response_model=List[EventModel], tags=["Events"])
async def get_active_events():
    """Return events that occurred within the last 24 hours."""
    db = await get_database()
    since = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
    cursor = (
        db.events.find({"timestamp": {"$gte": since}}, {"_id": 0}).sort("timestamp", -1)
    )
    events = await cursor.to_list(length=2000)
    return events


# ─────────────────────────────────────────────────────────────
# GET /events/{id} — Single event
# ─────────────────────────────────────────────────────────────
@app.get("/events/{event_id}", response_model=EventModel, tags=["Events"])
async def get_event_by_id(event_id: str):
    """Return a single event by its unique ID."""
    db = await get_database()
    event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No event found with id '{event_id}'",
        )
    return event


# ─────────────────────────────────────────────────────────────
# DELETE /events — Reset / wipe all events
# ─────────────────────────────────────────────────────────────
@app.delete("/events", tags=["Events"])
async def delete_all_events():
    """Delete ALL stored events. Use with caution — this is irreversible."""
    db = await get_database()
    result = await db.events.delete_many({})
    # Reset n8n log counters too
    _n8n_log["last_count"] = 0
    _n8n_log["total_ingested"] = 0
    _n8n_log["status"] = "reset"
    return {
        "message": "All events deleted",
        "deleted_count": result.deleted_count,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ─────────────────────────────────────────────────────────────
# GET /n8n/status — n8n ingestion status
# ─────────────────────────────────────────────────────────────
@app.get("/n8n/status", tags=["n8n"])
async def get_n8n_status():
    """Return the last n8n workflow execution status and ingestion metadata."""
    db = await get_database()
    total_in_db = await db.events.count_documents({})
    return {
        **_n8n_log,
        "events_in_db": total_in_db,
    }
