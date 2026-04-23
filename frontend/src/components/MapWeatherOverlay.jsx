import React, { useEffect, useRef } from 'react'

// ── Main overlay component ─────────────────────────────────────────────────────
export default function MapWeatherOverlay({ events, selectedEvent, config, mapRef }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({
    animFrame: null,
    time: 0,
  })

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const s = stateRef.current

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement)

    const lerp = (a, b, t) => a + (b - a) * t

    // Scientific color scale from the provided image
    // Red (Equator) -> Orange -> Yellow -> Green -> Cyan -> Blue (Poles)
    const getColorForLat = (lat) => {
      const absLat = Math.abs(lat)
      const n = absLat / 90 // Normalize 0-90 to 0-1
      
      // We want a vivid gradient
      // 0.0 (Equator): Deep Red
      // 0.2: Orange/Yellow
      // 0.4: Greenish Yellow
      // 0.6: Cyan
      // 0.8: Deep Blue
      // 1.0 (Poles): Purple/Blue
      
      if (n < 0.2) {
        const t = n / 0.2
        return `rgba(180, ${Math.floor(lerp(0, 80, t))}, 0, 0.4)`
      } else if (n < 0.4) {
        const t = (n - 0.2) / 0.2
        return `rgba(${Math.floor(lerp(180, 255, t))}, ${Math.floor(lerp(80, 255, t))}, 0, 0.4)`
      } else if (n < 0.6) {
        const t = (n - 0.4) / 0.2
        return `rgba(${Math.floor(lerp(255, 0, t))}, 255, ${Math.floor(lerp(0, 150, t))}, 0.4)`
      } else if (n < 0.8) {
        const t = (n - 0.6) / 0.2
        return `rgba(0, ${Math.floor(lerp(255, 100, t))}, 255, 0.4)`
      } else {
        const t = (n - 0.8) / 0.2
        return `rgba(${Math.floor(lerp(0, 50, t))}, ${Math.floor(lerp(100, 0, t))}, ${Math.floor(lerp(255, 180, t))}, 0.4)`
      }
    }

    const draw = () => {
      s.animFrame = requestAnimationFrame(draw)
      s.time++

      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)

      if (!config.heatmap || !mapRef?.current) return

      const map = mapRef.current
      
      ctx.save()
      
      // Calculate latitudes for the current view
      const bounds = map.getBounds()
      const north = bounds.getNorth()
      const south = bounds.getSouth()

      // Create vertical gradient
      // We use more steps for a smoother transition
      const steps = 60
      const gradient = ctx.createLinearGradient(0, 0, 0, H)

      for (let i = 0; i <= steps; i++) {
        const stop = i / steps
        // Web Mercator correction: i/steps to latitude is not linear, 
        // but for this visual effect, linear interpolation of latitude is acceptable
        const lat = north - stop * (north - south)
        gradient.addColorStop(stop, getColorForLat(lat))
      }

      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, W, H)
      
      // Add a subtle scanline effect to make it look "digital" and premium
      ctx.globalAlpha = 0.03
      ctx.fillStyle = '#fff'
      for(let y=0; y<H; y+=4) {
        ctx.fillRect(0, y, W, 1)
      }

      ctx.restore()
    }

    draw()
    return () => {
      cancelAnimationFrame(s.animFrame)
      ro.disconnect()
    }
  }, [config, mapRef])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none',
        zIndex: 450,
      }}
    />
  )
}
