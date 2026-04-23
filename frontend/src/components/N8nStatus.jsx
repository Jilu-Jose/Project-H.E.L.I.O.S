import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:8000'
const POLL_MS  = 15_000

/**
 * N8nStatus — polls /n8n/status and shows a compact status chip.
 * Mounts inside the Header.
 */
export default function N8nStatus() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStatus = useCallback(async () => {
    try {
      const { data: res } = await axios.get(`${API_BASE}/n8n/status`)
      setData(res)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()
    const id = setInterval(fetchStatus, POLL_MS)
    return () => clearInterval(id)
  }, [fetchStatus])

  // Derive display values
  const statusColor = () => {
    if (!data) return '#444'
    switch (data.status) {
      case 'success':          return '#ffffff'
      case 'duplicate_skipped': return '#aaaaaa'
      case 'reset':            return '#666666'
      case 'never_triggered':  return '#444444'
      default:                 return '#888888'
    }
  }

  const statusLabel = () => {
    if (!data) return 'OFFLINE'
    switch (data.status) {
      case 'success':           return 'OK'
      case 'duplicate_skipped': return 'DUPE'
      case 'reset':             return 'RESET'
      case 'never_triggered':   return 'IDLE'
      default:                  return 'ERR'
    }
  }

  const formatTime = (iso) => {
    if (!iso) return '—'
    const d = new Date(iso)
    return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  const isActive = data?.status === 'success'

  return (
    <div
      id="n8n-status-chip"
      title={data ? `Source: ${data.last_source ?? '—'} | Total ingested: ${data.total_ingested}` : 'n8n status unavailable'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${isActive ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: '4px',
        padding: '4px 11px',
        cursor: 'default',
        transition: 'border-color 0.3s',
      }}
    >
      {/* Blinking dot */}
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        background: statusColor(),
        display: 'inline-block',
        boxShadow: isActive ? '0 0 6px #fff, 0 0 12px rgba(255,255,255,0.4)' : 'none',
        ...(isActive ? {} : {}),
      }}
        className={isActive ? 'n8n-blink' : ''}
      />

      {/* n8n label */}
      <span style={{ fontSize: '10px', color: '#555', fontWeight: 700, letterSpacing: '0.08em' }}>
        N8N
      </span>

      {/* Status badge */}
      <span style={{
        fontSize: '10px', fontWeight: 700,
        color: statusColor(),
        letterSpacing: '0.06em',
        fontFamily: 'JetBrains Mono, monospace',
      }}>
        {loading ? '···' : statusLabel()}
      </span>

      {/* Divider */}
      {data?.last_trigger && (
        <>
          <span style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.1)' }} />
          {/* Last trigger time */}
          <span style={{ fontSize: '10px', color: '#555', fontFamily: 'JetBrains Mono, monospace' }}>
            {formatTime(data.last_trigger)}
          </span>
          {/* Event count */}
          <span style={{ fontSize: '10px', color: '#777', fontFamily: 'JetBrains Mono, monospace' }}>
            +{data.total_ingested}
          </span>
        </>
      )}
    </div>
  )
}
