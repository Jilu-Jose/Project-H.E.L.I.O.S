import React from 'react'
import N8nStatus from './N8nStatus'
import ResetButton from './ResetButton'

// ── Icon components ──────────────────────────────────────────────────────────
const ShieldIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

const RefreshIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
    <path d="M21 3v5h-5"/>
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
    <path d="M3 21v-5h5"/>
  </svg>
)

// ── Header component ─────────────────────────────────────────────────────────
/**
 * Top navigation bar for H.E.L.I.O.S dashboard.
 * Shows branding, n8n status, live status, event count, reset, and last-updated.
 */
export default function Header({ eventCount, loading, lastUpdated, onRefresh, onReset }) {
  const formatTime = (date) => {
    if (!date) return '—'
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  return (
    <header
      style={{
        background: 'linear-gradient(90deg, #000 0%, #0c0c0c 50%, #000 100%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        padding: '0 20px',
        height: '54px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        position: 'relative',
        zIndex: 10,
        gap: '12px',
      }}
    >
      {/* ── Left: Logo & branding ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '0 0 auto' }}>
        {/* Icon */}
        <div style={{
          width: '34px', height: '34px',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.22)',
          borderRadius: '6px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#ffffff',
        }}>
          <ShieldIcon />
        </div>

        {/* Title */}
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <h1 style={{
              fontSize: '17px', fontWeight: 800, letterSpacing: '0.14em',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif',
            }}>
              H.E.L.I.O.S
            </h1>
            <span style={{ fontSize: '9px', color: '#444', letterSpacing: '0.1em', fontWeight: 600 }}>
              SENTINEL DASHBOARD
            </span>
          </div>
          <p style={{ fontSize: '9px', color: '#2a2a2a', letterSpacing: '0.05em', marginTop: '1px', fontFamily: 'JetBrains Mono, monospace' }}>
            HAZARD EVENT LOG FOR IONOSPHERIC & OBSERVABLE SURVEILLANCE
          </p>
        </div>
      </div>

      {/* ── Center divider line ── */}
      <div style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: '160px', height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
        pointerEvents: 'none',
      }} />

      {/* ── Right: All indicators ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '0 0 auto' }}>

        {/* n8n workflow status */}
        <N8nStatus />

        {/* Divider */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)' }} />

        {/* Reset data button */}
        <ResetButton onReset={onReset} />

        {/* Divider */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)' }} />

        {/* Event count badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '4px', padding: '4px 11px',
        }}>
          <span style={{ fontSize: '10px', color: '#555', letterSpacing: '0.06em', fontWeight: 600 }}>EVENTS</span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', fontFamily: 'JetBrains Mono, monospace' }}>
            {loading ? '…' : eventCount}
          </span>
        </div>

        {/* Last updated + manual refresh */}
        {lastUpdated && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <button
              id="manual-refresh-btn"
              onClick={onRefresh}
              title="Refresh now"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#555', padding: '2px', display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#555'}
            >
              <RefreshIcon />
            </button>
            <span style={{ fontSize: '11px', color: '#444', fontFamily: 'JetBrains Mono, monospace' }}>
              {formatTime(lastUpdated)}
            </span>
          </div>
        )}

        {/* Live dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <div className="live-dot" />
          <span style={{ fontSize: '10px', fontWeight: 700, color: '#888', letterSpacing: '0.08em' }}>
            LIVE
          </span>
        </div>
      </div>
    </header>
  )
}
