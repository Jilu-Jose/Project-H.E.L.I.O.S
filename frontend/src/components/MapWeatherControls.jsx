import React from 'react'

const CONTROLS = [
  { key: 'heatmap', label: 'Heat Map',  color: '#f59e0b' },
]

export default function MapWeatherControls({ config, onChange }) {
  return (
    <div style={{
      position: 'absolute',
      bottom: '42px',
      right: '12px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
      padding: '8px 10px',
      background: 'rgba(0,0,0,0.88)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '10px',
      backdropFilter: 'blur(12px)',
      boxShadow: '0 4px 24px rgba(0,0,0,0.7)',
    }}>
      {/* Header */}
      <div style={{
        fontSize: '9px',
        color: '#444',
        fontFamily: 'JetBrains Mono, monospace',
        letterSpacing: '0.12em',
        marginBottom: '2px',
        textAlign: 'center',
      }}>
        WEATHER LAYERS
      </div>

      {CONTROLS.map(({ key, icon, label, color }) => {
        const active = config[key]
        return (
          <button
            key={key}
            onClick={() => onChange(key, !active)}
            title={`Toggle ${label}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '5px 10px 5px 8px',
              borderRadius: '6px',
              border: `1px solid ${active ? color : 'rgba(255,255,255,0.08)'}`,
              background: active ? `${color}18` : 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              transition: 'all 0.18s ease',
              boxShadow: active ? `0 0 8px ${color}44, inset 0 0 6px ${color}18` : 'none',
              outline: 'none',
            }}
          >

            <span style={{
              fontSize: '10px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              color: active ? color : '#555',
              letterSpacing: '0.04em',
              transition: 'color 0.18s ease',
            }}>
              {label}
            </span>
            {/* Active indicator dot */}
            <div style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: active ? color : 'rgba(255,255,255,0.1)',
              boxShadow: active ? `0 0 5px ${color}` : 'none',
              marginLeft: 'auto',
              transition: 'all 0.18s ease',
              flexShrink: 0,
            }} />
          </button>
        )
      })}
    </div>
  )
}
