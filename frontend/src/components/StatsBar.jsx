import React, { useMemo } from 'react'

// Severity scale with distinct colors
const SEVERITY_META = {
  emergency: { color: '#ff4444', label: 'EMERGENCY' },
  warning:   { color: '#f59e0b', label: 'WARNING'   },
  watch:     { color: '#22c55e', label: 'WATCH'     },
}

/**
 * StatsBar — Horizontal statistics strip beneath the header.
 * Shows total events and count breakdown by severity and top categories.
 */
export default function StatsBar({ events }) {
  const stats = useMemo(() => {
    const counts = { emergency: 0, warning: 0, watch: 0 }
    const cats = {}

    events.forEach(e => {
      if (counts[e.severity] !== undefined) counts[e.severity]++
      cats[e.category] = (cats[e.category] ?? 0) + 1
    })

    const topCats = Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)

    return { counts, topCats, total: events.length }
  }, [events])

  const severities = ['emergency', 'warning', 'watch']

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '5px 16px',
      background: '#050505',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      flexShrink: 0,
      overflowX: 'auto',
    }}>
      {/* Total */}
      <div className="stat-card">
        <span style={{ fontSize: '10px', color: '#444', letterSpacing: '0.06em', fontWeight: 600 }}>TOTAL</span>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
          {stats.total}
        </span>
      </div>

      {/* Divider */}
      <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }} />

      {/* Severity counts */}
      {severities.map(sev => {
        const { color, label } = SEVERITY_META[sev]
        return (
          <div key={sev} className="stat-card" style={{ borderColor: `${color}33` }}>
            <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: color, boxShadow: `0 0 5px ${color}88` }} />
            <span style={{ fontSize: '10px', color, fontWeight: 600, letterSpacing: '0.05em' }}>{label}</span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
              {stats.counts[sev]}
            </span>
          </div>
        )
      })}

      {/* Category breakdown */}
      {stats.topCats.length > 0 && (
        <>
          <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }} />
          {stats.topCats.map(([cat, count]) => (
            <div key={cat} className="stat-card">
              <span style={{ fontSize: '10px', color: '#555', letterSpacing: '0.04em' }}>{cat}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#aaa', fontFamily: 'JetBrains Mono, monospace' }}>
                {count}
              </span>
            </div>
          ))}
        </>
      )}

      {/* Poll indicator */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
        <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#fff', opacity: 0.3 }} />
        <span style={{ fontSize: '10px', color: '#333', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.04em' }}>
          POLL 10s
        </span>
      </div>
    </div>
  )
}
