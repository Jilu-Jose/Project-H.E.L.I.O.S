"""
H.E.L.I.O.S — Hazard Event Log for Ionospheric & Observable Surveillance
Pydantic models for disaster event schema validation.
"""

from pydantic import BaseModel, Field
from typing import Literal, Optional


class EventModel(BaseModel):
    """
    Core disaster event model.
    All events ingested from n8n or any external pipeline must match this schema.
    """
    id: str = Field(..., description="Unique event identifier (e.g. EONET event ID)")
    title: str = Field(..., description="Human-readable event title")
    category: str = Field(..., description="Disaster category (e.g. Wildfires, Floods)")
    severity: Literal["watch", "warning", "emergency"] = Field(
        ..., description="Severity level: watch < warning < emergency"
    )
    region: str = Field(..., description="Geographic region or country name")
    summary: str = Field(..., description="Short description of the event")
    latitude: float = Field(..., ge=-90, le=90, description="Latitude coordinate")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude coordinate")
    epicImageUrl: Optional[str] = Field(None, description="NASA EPIC or other image URL")
    sourceUrl: Optional[str] = Field(None, description="Primary news / data source URL")
    timestamp: str = Field(
        ..., description="ISO 8601 datetime string (e.g. 2024-01-15T12:00:00Z)"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "id": "EONET_6789",
                "title": "Category 5 Hurricane Helene",
                "category": "Severe Storms",
                "severity": "emergency",
                "region": "Caribbean Sea",
                "summary": "Rapidly intensifying hurricane with sustained winds of 185 mph.",
                "latitude": 18.4655,
                "longitude": -66.1057,
                "epicImageUrl": "https://epic.gsfc.nasa.gov/archive/natural/2024/09/26/png/epic_1b_20240926001234.png",
                "sourceUrl": "https://www.nhc.noaa.gov/",
                "timestamp": "2024-09-26T12:00:00Z"
            }
        }
