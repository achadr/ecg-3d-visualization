import { useState } from 'react'
import type { ElectrophysiologyPoint } from '../types/electrophysiology'
import { getIndicatorColorFromIndex } from '../utils/dataGenerator'
import PointDataDisplay from './PointDataDisplay'
import './PinnedPointsDisplay.css'
import {
  PINNED_PANEL_TOP_OFFSET_PX,
  PINNED_PANEL_VERTICAL_SPACING_PX,
  VOLTAGE_DECIMAL_PLACES,
} from '../constants/visualization'

/**
 * Props for PinnedPointsDisplay component
 */
interface PinnedPointsDisplayProps {
  pinnedPoints: ElectrophysiologyPoint[]
  onUnpin: (point: ElectrophysiologyPoint) => void
  /** 'panels' (desktop, default): one stacked panel per point. 'chips' (phone): a row of chips. */
  variant?: 'panels' | 'chips'
}

/** Identifies a pinned point (the same id can come back in a later batch) */
const pointKey = (point: ElectrophysiologyPoint) => `${point.id}-${point.timestamp}`

/**
 * PinnedPointsDisplay Component
 * Displays multiple UI panels for pinned points
 * Each pinned point gets its own panel that can be unpinned
 *
 * On a phone (variant 'chips') each pinned point is a chip; tapping a chip
 * opens its details above the row, ✕ unpins it.
 */
function PinnedPointsDisplay({ pinnedPoints, onUnpin, variant = 'panels' }: PinnedPointsDisplayProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null)

  if (pinnedPoints.length === 0) return null

  if (variant === 'chips') {
    const expandedIndex = pinnedPoints.findIndex((p) => pointKey(p) === expandedKey)
    const expanded = expandedIndex >= 0 ? pinnedPoints[expandedIndex] : null
    const expandedColor = expanded ? getIndicatorColorFromIndex(expandedIndex) : undefined

    return (
      <div className="pinned-chips-container">
        {expanded && (
          <div className="pinned-chip-details" style={{ borderColor: expandedColor }}>
            <h3 style={{ color: expandedColor, borderBottomColor: expandedColor }}>Pinned #{expanded.id}</h3>
            <PointDataDisplay point={expanded} labelColor={expandedColor} compact />
            <div className="button-group">
              <button
                className="btn-unpin"
                style={{ backgroundColor: expandedColor, color: '#000' }}
                onClick={() => {
                  setExpandedKey(null)
                  onUnpin(expanded)
                }}
              >
                Unpin
              </button>
            </div>
          </div>
        )}
        <ul className="pinned-chips" aria-label="Pinned points">
          {pinnedPoints.map((point, index) => {
            const color = getIndicatorColorFromIndex(index)
            const key = pointKey(point)
            const isExpanded = key === expandedKey
            return (
              <li key={`pinned-chip-${key}`} className="pinned-chip" style={{ borderColor: color, color }}>
                <button
                  className="pinned-chip-label"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedKey(isExpanded ? null : key)}
                >
                  #{point.id} {point.voltage.toFixed(VOLTAGE_DECIMAL_PLACES)} mV
                </button>
                <button
                  className="pinned-chip-remove"
                  aria-label={`Unpin point #${point.id}`}
                  onClick={() => {
                    if (isExpanded) setExpandedKey(null)
                    onUnpin(point)
                  }}
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div className="pinned-points-container">
      {pinnedPoints.map((point, index) => {
        const indicatorColor = getIndicatorColorFromIndex(index)
        return (
          <div
            key={`pinned-panel-${point.id}-${point.timestamp}`}
            className="pinned-panel"
            style={{
              top: `${PINNED_PANEL_TOP_OFFSET_PX + index * PINNED_PANEL_VERTICAL_SPACING_PX}px`,
              borderColor: indicatorColor
            }}
          >
            <h3 style={{ color: indicatorColor, borderBottomColor: indicatorColor }}>Pinned #{point.id}</h3>
            <PointDataDisplay point={point} labelColor={indicatorColor} />
            <div className="button-group">
              <button
                className="btn-unpin"
                style={{
                  backgroundColor: indicatorColor,
                  color: '#000'
                }}
                onClick={() => onUnpin(point)}
              >
                Unpin
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PinnedPointsDisplay
