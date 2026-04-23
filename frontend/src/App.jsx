import React, { useState, useCallback, useMemo } from 'react'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import EventList from './components/EventList'
import MapView from './components/Map'
import useEvents from './hooks/useEvents'
import './index.css'

/**
 * H.E.L.I.O.S — Root application component.
 *
 * State:
 *   selectedEvent — currently highlighted event (clicked from list or map)
 *   filter        — severity filter: 'all' | 'watch' | 'warning' | 'emergency'
 *   search        — text search query
 */
export default function App() {
  const { events, loading, error, lastUpdated, refresh } = useEvents()
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  // Apply severity filter + text search
  const filteredEvents = useMemo(() => {
    return events
      .filter(e => filter === 'all' || e.severity === filter)
      .filter(e => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        return (
          e.title.toLowerCase().includes(q)    ||
          e.region.toLowerCase().includes(q)   ||
          e.category.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q)
        )
      })
  }, [events, filter, search])

  const handleEventSelect = useCallback((event) => {
    setSelectedEvent(prev => prev?.id === event.id ? null : event)
  }, [])

  return (
    <div className="app-root">
      {/* ── Header ── */}
      <Header
        eventCount={events.length}
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={refresh}
        onReset={refresh}
      />

      {/* ── Stats strip ── */}
      <StatsBar events={events} />

      {/* ── Error banner ── */}
      {error && (
        <div style={{
          padding: '8px 16px', background: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          fontSize: '12px', color: '#aaa', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ color: '#fff' }}></span>
          <span>Cannot reach H.E.L.I.O.S API — {error}</span>
          <button
            onClick={refresh}
            style={{ marginLeft: 'auto', fontSize: '11px', color: '#fff', background: 'none', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Loading state ── */}
      {loading && (
        <div style={{
          padding: '4px 16px', background: 'rgba(255,255,255,0.03)',
          fontSize: '11px', color: '#777',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', border: '1.5px solid #aaa', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
          Connecting to H.E.L.I.O.S data stream…
        </div>
      )}

      {/* ── Main dashboard ── */}
      <main className="dashboard-main">
        {/* Left: event list */}
        <aside className="event-panel">
          <EventList
            events={filteredEvents}
            selectedEvent={selectedEvent}
            onSelect={handleEventSelect}
            filter={filter}
            setFilter={setFilter}
            search={search}
            setSearch={setSearch}
          />
        </aside>

        {/* Right: map */}
        <section className="map-panel">
          <MapView
            events={filteredEvents}
            selectedEvent={selectedEvent}
            onMarkerClick={handleEventSelect}
          />
        </section>
      </main>

      {/* Spin keyframe (inline — can't use CSS keyframes in JSX directly) */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
