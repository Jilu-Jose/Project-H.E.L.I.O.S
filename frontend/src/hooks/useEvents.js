import { useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:8000'
const POLL_INTERVAL_MS = 10_000  // 10 seconds

/**
 * useEvents — Custom React hook for fetching and polling disaster events.
 *
 * Returns:
 *   events       — Array of EventModel objects (sorted newest-first)
 *   loading      — True on initial load only
 *   error        — Error message string or null
 *   lastUpdated  — Date object of last successful fetch
 *   refresh      — Manual refresh function
 */
export default function useEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const intervalRef = useRef(null)

  const fetchEvents = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true)
    try {
      // Fetch all events (not just active) so the dashboard shows history too
      const { data } = await axios.get(`${API_BASE}/events`)
      setEvents(data)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      const msg = err.response?.data?.detail ?? err.message ?? 'Failed to connect to H.E.L.I.O.S API'
      setError(msg)
      console.error('[H.E.L.I.O.S] Fetch error:', msg)
    } finally {
      if (isInitial) setLoading(false)
    }
  }, [])

  // Initial fetch + polling setup
  useEffect(() => {
    fetchEvents(true)

    intervalRef.current = setInterval(() => {
      fetchEvents(false)
    }, POLL_INTERVAL_MS)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [fetchEvents])

  return {
    events,
    loading,
    error,
    lastUpdated,
    refresh: () => fetchEvents(false),
  }
}
