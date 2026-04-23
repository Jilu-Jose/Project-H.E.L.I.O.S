"""
H.E.L.I.O.S — Seed Script
Loads seed_data.json and POSTs each event to the running FastAPI server.

Usage:
    python seed_events.py
"""

import json
import httpx
import asyncio
from pathlib import Path


API_URL = "http://localhost:8000/events"
SEED_FILE = Path(__file__).parent / "seed_data.json"


async def seed():
    events = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    print(f"[H.E.L.I.O.S] Seeding {len(events)} events → {API_URL}\n")

    async with httpx.AsyncClient(timeout=10.0) as client:
        for event in events:
            try:
                resp = await client.post(API_URL, json=event)
                if resp.status_code == 201:
                    print(f"  ✅  {event['id']:15s}  {event['title'][:55]}")
                elif resp.status_code == 409:
                    print(f"  ⏭️   {event['id']:15s}  Already exists — skipped")
                else:
                    print(f"  ❌  {event['id']:15s}  HTTP {resp.status_code}: {resp.text}")
            except Exception as exc:
                print(f"  ❌  {event['id']:15s}  Error: {exc}")

    print("\n[H.E.L.I.O.S] Seeding complete.")


if __name__ == "__main__":
    asyncio.run(seed())
