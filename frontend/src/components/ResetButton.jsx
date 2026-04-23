import React, { useState, useRef, useCallback } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:8000'

/**
 * ResetButton — two-step confirmation before wiping all events.
 * Props:
 *   onReset — callback fired after successful deletion
 */
export default function ResetButton({ onReset }) {
  const [phase,   setPhase]   = useState('idle') // 'idle' | 'confirm' | 'loading' | 'done'
  const timerRef = useRef(null)

  const handleClick = useCallback(async () => {
    if (phase === 'idle') {
      // First click: ask for confirmation
      setPhase('confirm')
      // Auto-revert after 4 s if no second click
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setPhase('idle'), 4000)
      return
    }

    if (phase === 'confirm') {
      clearTimeout(timerRef.current)
      setPhase('loading')
      try {
        await axios.delete(`${API_BASE}/events`)
        setPhase('done')
        onReset?.()
        setTimeout(() => setPhase('idle'), 2500)
      } catch {
        setPhase('idle')
      }
    }
  }, [phase, onReset])

  const label = {
    idle:    '⟳  RESET DATA',
    confirm: '⚠  CONFIRM?',
    loading: '···',
    done:    '✓  CLEARED',
  }[phase]

  const extraStyle = {
    idle:    {},
    confirm: { borderColor: 'rgba(255,255,255,0.85)', color: '#fff', background: 'rgba(255,255,255,0.1)' },
    loading: { opacity: 0.5, cursor: 'wait' },
    done:    { borderColor: 'rgba(255,255,255,0.6)', color: '#ccc' },
  }[phase]

  return (
    <button
      id="reset-data-btn"
      className={`reset-btn ${phase === 'confirm' ? 'confirming' : ''}`}
      onClick={handleClick}
      disabled={phase === 'loading'}
      title={phase === 'idle' ? 'Delete all events from database' : 'Click again to confirm deletion'}
      style={extraStyle}
    >
      {label}
    </button>
  )
}
