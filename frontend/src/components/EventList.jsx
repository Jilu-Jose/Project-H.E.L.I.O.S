import React, { useState, useMemo } from 'react'
import { getSeverityColor } from '../utils/severityColors'

// ── Icons ─────────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#64748b' }}>
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
)

const AlertIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)

const ClockIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
)

const MapPinIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)

// ── Time formatter ────────────────────────────────────────────────────────────
function formatRelativeTime(timestamp) {
  if (!timestamp) return '—'
  const date = new Date(timestamp)
  if (isNaN(date)) return timestamp
  const now = Date.now()
  const diffMs = now - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHrs = Math.floor(diffMins / 60)
  if (diffHrs < 24) return `${diffHrs}h ago`
  return `${Math.floor(diffHrs / 24)}d ago`
}

// ── Event Item ────────────────────────────────────────────────────────────────
function EventItem({ event, isSelected, onClick }) {
  const { hex, badgeClass, label } = getSeverityColor(event.severity)

  return (
    <div
      className={`event-item animate-fade-in-up ${isSelected ? 'selected' : ''}`}
      onClick={() => onClick(event)}
      style={{ borderLeft: isSelected ? `2px solid ${hex}` : '2px solid transparent' }}
    >
      {/* Top row: title + severity badge */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
        <p style={{
          fontSize: '13px', fontWeight: 600, color: '#e2e8f0',
          lineHeight: 1.3, flex: 1,
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>
          {event.title}
        </p>
        <span className={`badge-${event.severity}`} style={{
          flexShrink: 0, fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
          padding: '2px 7px', borderRadius: '10px',
        }}>
          {label}
        </span>
      </div>

      {/* Category tag */}
      <div style={{ marginBottom: '6px' }}>
        <span style={{
          fontSize: '10px', color: '#aaaaaa', fontWeight: 500,
          background: 'rgba(255,255,255,0.06)', padding: '2px 7px',
          borderRadius: '4px', display: 'inline-block',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          {event.category}
        </span>
      </div>

      {/* Bottom row: region + time */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#555' }}>
          <MapPinIcon />
          <span style={{ fontSize: '11px' }}>{event.region}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#444' }}>
          <ClockIcon />
          <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace' }}>
            {formatRelativeTime(event.timestamp)}
          </span>
        </div>
      </div>

      {/* Severity glow strip at bottom */}
      {isSelected && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px',
          background: `linear-gradient(90deg, transparent, ${hex}, transparent)`,
        }} />
      )}
    </div>
  )
}

// ── EventList ─────────────────────────────────────────────────────────────────
/**
 * Left-panel event list with search, severity filters, and click-to-zoom.
 */
export default function EventList({ events, selectedEvent, onSelect, filter, setFilter, search, setSearch }) {
  const filters = [
    { key: 'all',       label: 'All' },
    { key: 'emergency', label: 'Emergency' },
    { key: 'warning',   label: 'Warning' },
    { key: 'watch',     label: 'Watch' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Search ── */}
      <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}>
            <SearchIcon />
          </div>
          <input
            id="event-search"
            type="text"
            className="search-input"
            placeholder="Search events, regions…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ── Filters ── */}
      <div style={{
        display: 'flex', gap: '5px', padding: '8px 12px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexWrap: 'wrap',
      }}>
        {filters.map(f => (
          <button
            key={f.key}
            id={`filter-${f.key}`}
            className={`filter-btn ${filter === f.key ? `active-${f.key}` : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── List header ── */}
      <div style={{ padding: '8px 14px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '10px', fontWeight: 600, color: '#444', letterSpacing: '0.08em' }}>
          EVENTS
        </span>
        <span style={{ fontSize: '10px', color: '#333', fontFamily: 'JetBrains Mono, monospace' }}>
          {events.length} shown
        </span>
      </div>

      {/* ── Scrollable list ── */}
      <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
        {events.length === 0 ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '200px', gap: '12px', color: '#333',
          }}>
            <AlertIcon />
            <span style={{ fontSize: '13px' }}>No events found</span>
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ fontSize: '11px', color: '#aaa', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          events.map(event => (
            <EventItem
              key={event.id}
              event={event}
              isSelected={selectedEvent?.id === event.id}
              onClick={onSelect}
            />
          ))
        )}
      </div>
    </div>
  )
}
