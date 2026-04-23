import React, { useEffect, useRef, useCallback, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { getSeverityHex, getSeverityGlow } from '../utils/severityColors'
import MapWeatherOverlay from './MapWeatherOverlay'
import MapWeatherControls from './MapWeatherControls'

// ── Capture the Leaflet map instance for pixel-coordinate queries ──────────────
function MapRefCapture({ mapRef }) {
  const map = useMap()
  useEffect(() => { mapRef.current = map }, [map, mapRef])
  return null
}

// ── Fly-to controller ─────────────────────────────────────────────────────────
function FlyController({ selectedEvent }) {
  const map = useMap()
  useEffect(() => {
    if (!selectedEvent) return
    map.flyTo([selectedEvent.latitude, selectedEvent.longitude], 6, { duration: 1.2 })
  }, [selectedEvent, map])
  return null
}

// ── Popup content ─────────────────────────────────────────────────────────────
function EventPopup({ event }) {
  const hex = getSeverityHex(event.severity)
  return (
    <div style={{
      minWidth: '240px', maxWidth: '300px',
      padding: '14px', fontFamily: 'Inter, sans-serif',
    }}>
      {/* Severity strip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: hex, boxShadow: `0 0 6px ${hex}` }} />
        <span style={{ fontSize: '9px', color: hex, fontWeight: 700, letterSpacing: '0.1em' }}>
          {event.severity.toUpperCase()}
        </span>
        <span style={{
          fontSize: '9px', color: '#555', marginLeft: 'auto',
          background: 'rgba(255,255,255,0.06)', padding: '1px 6px', borderRadius: '3px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          {event.category}
        </span>
      </div>

      {/* Title */}
      <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#f0f0f0', marginBottom: '6px', lineHeight: 1.3 }}>
        {event.title}
      </h3>

      {/* Region */}
      <p style={{ fontSize: '11px', color: '#555', marginBottom: '8px' }}>
        {event.region}
      </p>

      {/* Epic image */}
      {event.epicImageUrl && (
        <img
          src={event.epicImageUrl}
          alt={event.title}
          style={{
            width: '100%', height: '120px', objectFit: 'cover',
            borderRadius: '6px', marginBottom: '8px',
            border: '1px solid rgba(0, 212, 255, 0.15)',
          }}
          onError={e => { e.target.style.display = 'none' }}
        />
      )}

      {/* Summary */}
      <p style={{
        fontSize: '12px', color: '#888', lineHeight: 1.5, marginBottom: '10px',
        display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {event.summary}
      </p>

      {/* Source link */}
      {event.sourceUrl && (
        <a
          href={event.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: '11px', color: '#aaa', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '4px',
            border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px',
            padding: '3px 8px', width: 'fit-content',
          }}
        >
          View Source →
        </a>
      )}
    </div>
  )
}

// ── Default weather config ─────────────────────────────────────────────────────
const DEFAULT_WEATHER = {
  heatmap: true,
}

// ── Map component ─────────────────────────────────────────────────────────────
export default function MapView({ events, selectedEvent, onMarkerClick }) {
  const mapRef = useRef(null)
  const [weather, setWeather] = useState(DEFAULT_WEATHER)

  const handleWeatherChange = useCallback((key, value) => {
    setWeather(prev => ({ ...prev, [key]: value }))
  }, [])


  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>

      {/* ── Map watermark ── */}
      <div style={{
        position: 'absolute', top: '12px', right: '12px', zIndex: 1000,
        background: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '6px', padding: '5px 11px',
        fontSize: '10px', color: '#444', fontFamily: 'JetBrains Mono, monospace',
        backdropFilter: 'blur(8px)', letterSpacing: '0.06em',
      }}>
        H.E.L.I.O.S · LIVE FEED
      </div>

      {/* ── Severity legend ── */}
      <div style={{
        position: 'absolute', bottom: '42px', left: '12px', zIndex: 1000,
        background: 'rgba(0,0,0,0.88)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '6px', padding: '8px 12px',
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{ fontSize: '9px', color: '#333', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em', marginBottom: '6px' }}>
          SEVERITY
        </div>
        {[
          { key: 'emergency', color: '#ff4444', label: 'Emergency' },
          { key: 'warning',   color: '#f59e0b', label: 'Warning' },
          { key: 'watch',     color: '#22c55e', label: 'Watch' },
        ].map(({ key, color, label }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }} />
            <span style={{ fontSize: '11px', color: '#888' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── Weather layer controls ── */}
      <MapWeatherControls config={weather} onChange={handleWeatherChange} />

      {/* ── Leaflet map ── */}
      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
        attributionControl={true}
      >
        {/* Dark base tile */}
        <TileLayer
          attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, DeLorme, NAVTEQ'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          maxZoom={16}
        />

        {/* Capture Leaflet map instance */}
        <MapRefCapture mapRef={mapRef} />

        {/* Fly-to on event select */}
        <FlyController selectedEvent={selectedEvent} />

        {/* Event markers */}
        {events.map(event => {
          const hex = getSeverityHex(event.severity)
          const isSelected = selectedEvent?.id === event.id

          return (
            <CircleMarker
              key={event.id}
              center={[event.latitude, event.longitude]}
              radius={isSelected ? 14 : 9}
              pathOptions={{
                color:       hex,
                fillColor:   hex,
                fillOpacity: isSelected ? 0.9 : 0.65,
                weight:      isSelected ? 3 : 1.5,
                opacity:     1,
              }}
              eventHandlers={{ click: () => onMarkerClick(event) }}
            >
              <Popup>
                <EventPopup event={event} />
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>

      {/* ── Canvas weather overlay (above Leaflet, pointer-events: none) ── */}
      <MapWeatherOverlay
        events={events}
        selectedEvent={selectedEvent}
        config={weather}
        mapRef={mapRef}
      />

      {/* ── Keyframes for pulsing rings ── */}
      <style>{`
        @keyframes radar-ring {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(2.8); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
