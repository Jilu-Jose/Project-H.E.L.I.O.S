/**
 * H.E.L.I.O.S — Severity color utilities
 * Maps severity level to Tailwind CSS classes and Leaflet hex values.
 */

export const SEVERITY_COLORS = {
  emergency: {
    hex:        '#ef4444',
    glow:       'rgba(239, 68, 68, 0.6)',
    badgeClass: 'badge-emergency',
    label:      'EMERGENCY',
    dot:        'bg-red-500',
  },
  warning: {
    hex:        '#f59e0b',
    glow:       'rgba(245, 158, 11, 0.6)',
    badgeClass: 'badge-warning',
    label:      'WARNING',
    dot:        'bg-amber-400',
  },
  watch: {
    hex:        '#22c55e',
    glow:       'rgba(34, 197, 94, 0.6)',
    badgeClass: 'badge-watch',
    label:      'WATCH',
    dot:        'bg-green-400',
  },
}

/**
 * Returns the color config for a severity level.
 * Falls back to watch if severity is unrecognised.
 */
export const getSeverityColor = (severity) =>
  SEVERITY_COLORS[severity] ?? SEVERITY_COLORS.watch

/**
 * Returns hex color string for Leaflet marker rendering.
 */
export const getSeverityHex = (severity) =>
  getSeverityColor(severity).hex

/**
 * Returns glow color for CSS box-shadow effects.
 */
export const getSeverityGlow = (severity) =>
  getSeverityColor(severity).glow
