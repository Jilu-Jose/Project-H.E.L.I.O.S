# H.E.L.I.O.S — Hazard Event Log for Ionospheric & Observable Surveillance

> Real-time disaster monitoring dashboard powered by FastAPI + MongoDB + React + Leaflet.js

![H.E.L.I.O.S Dashboard](https://img.shields.io/badge/H.E.L.I.O.S-v1.0.0-00d4ff?style=flat-square&labelColor=080e1a)

---

## 📁 Project Structure

```
Project-H.E.L.I.O.S/
├── backend/
│   ├── main.py           ← FastAPI app + 4 REST endpoints
│   ├── models.py         ← Pydantic event schema
│   ├── database.py       ← Async MongoDB (Motor) connection
│   ├── requirements.txt  ← Python dependencies
│   └── .env              ← MongoDB connection config (edit this)
├── frontend/
│   └── src/
│       ├── App.jsx                    ← Root component, state, polling
│       ├── main.jsx                   ← React entry point
│       ├── index.css                  ← Global dark theme styles
│       ├── components/
│       │   ├── Header.jsx             ← Top bar with LIVE indicator
│       │   ├── StatsBar.jsx           ← Event count stats strip
│       │   ├── EventList.jsx          ← Left panel: list, search, filters
│       │   └── Map.jsx                ← Right panel: Leaflet interactive map
│       ├── hooks/
│       │   └── useEvents.js           ← Polling hook (10s interval)
│       └── utils/
│           └── severityColors.js      ← Severity → color mapping
├── seed_data.json        ← 7 sample disaster events
├── seed_events.py        ← Script to load seed data into the API
└── README.md
```

---

## ⚙️ Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Python | 3.10+ | [python.org](https://python.org) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| MongoDB | 6.0+ | [mongodb.com](https://www.mongodb.com/try/download/community) |

> **MongoDB must be running before starting the backend.**  
> Start it with: `mongod` (Windows) or `brew services start mongodb-community` (macOS)

---

## 🚀 Quick Start

### 1. Configure MongoDB (`.env`)

Edit `backend/.env`:

```env
# Local MongoDB (default)
MONGO_URI=mongodb://localhost:27017
DB_NAME=helios

# OR MongoDB Atlas:
# MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net
```

---

### 2. Start the Backend

```powershell
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```

Backend API will be live at: **http://localhost:8000**  
Interactive docs (Swagger): **http://localhost:8000/docs**

---

### 3. Start the Frontend

Open a new terminal:

```powershell
cd frontend
npm install        # (already done if you followed setup)
npm run dev
```

Dashboard will be live at: **http://localhost:5173**

---

### 4. Load Sample Data

With the backend running, open a third terminal:

```powershell
# Install httpx (once)
pip install httpx

# Run seed script
python seed_events.py
```

This loads 7 real disaster event examples (Hurricane, Wildfire, Flood, Earthquake, Volcano, Dust Storm, Ice Shelf) into MongoDB.

---

## 🌐 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Backend health check |
| `POST` | `/events` | Ingest a new event (duplicate-safe) |
| `GET` | `/events` | All events (newest first) |
| `GET` | `/events/active` | Events from last 24 hours |
| `GET` | `/events/{id}` | Single event by ID |

### POST /events — Example body

```json
{
  "id": "EONET_12345",
  "title": "Category 4 Hurricane Maria",
  "category": "Severe Storms",
  "severity": "emergency",
  "region": "Caribbean Sea",
  "summary": "Major hurricane approaching Puerto Rico with 150 mph winds.",
  "latitude": 18.2208,
  "longitude": -66.5901,
  "epicImageUrl": "https://epic.gsfc.nasa.gov/example.png",
  "sourceUrl": "https://www.nhc.noaa.gov/",
  "timestamp": "2026-04-21T12:00:00Z"
}
```

---

## 🔗 n8n Integration

In your n8n workflow, add an **HTTP Request** node at the end:

- **Method**: POST  
- **URL**: `http://localhost:8000/events`  
- **Content-Type**: `application/json`  
- **Body**:

```json
{
  "id": "{{$json.id}}",
  "title": "{{$json.title}}",
  "category": "{{$json.categories[0].title}}",
  "severity": "{{$json.severity}}",
  "region": "{{$json.region}}",
  "summary": "{{$json.summary}}",
  "latitude": "{{$json.geometry[0].coordinates[1]}}",
  "longitude": "{{$json.geometry[0].coordinates[0]}}",
  "epicImageUrl": "{{$json.epicImageUrl}}",
  "sourceUrl": "{{$json.sources[0].url}}",
  "timestamp": "{{$json.geometry[0].date}}"
}
```

> Duplicate events (same `id`) are automatically skipped with a 409 response — safe to retry.

---

## 🎨 Feature Summary

| Feature | Details |
|---------|---------|
| **Real-time polling** | Fetches `/events` every 10 seconds |
| **Severity filtering** | All / Emergency / Warning / Watch |
| **Text search** | Filters by title, region, category, summary |
| **Map fly-to** | Clicking event animates map to location |
| **Popup details** | Title, summary, EPIC image, source link |
| **Stats bar** | Live counts by severity & top categories |
| **Duplicate-safe API** | Idempotent event ingestion |
| **Dark theme** | Full glassmorphism dark UI with glow effects |
