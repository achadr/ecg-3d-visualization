import { getTissueLegend } from '../utils/tissueLegend'
import './TissueLegend.css'

interface TissueLegendProps {
  /** 'panel' (desktop, default): bottom-left panel. 'row' (phone): one line under the ECG strip. */
  variant?: 'panel' | 'row'
}

/**
 * TissueLegend Component
 * Explains the colours of the points: tissue type and voltage range.
 */
function TissueLegend({ variant = 'panel' }: TissueLegendProps) {
  const entries = getTissueLegend()

  if (variant === 'row') {
    return (
      <ul className="tissue-legend tissue-legend-row" aria-label="Tissue by voltage">
        {entries.map((entry) => (
          <li key={entry.type} title={`${entry.label} ${entry.range}`}>
            <span className="tissue-dot" style={{ background: entry.color }} aria-hidden="true" />
            <span className="sr-only">{entry.label} </span>
            {entry.shortRange}
          </li>
        ))}
        <li className="tissue-legend-unit">mV</li>
      </ul>
    )
  }

  return (
    <div className="tissue-legend tissue-legend-panel">
      <div className="tissue-legend-title">Tissue · voltage</div>
      <ul aria-label="Tissue by voltage">
        {entries.map((entry) => (
          <li key={entry.type}>
            <span className="tissue-dot" style={{ background: entry.color }} aria-hidden="true" />
            {entry.label} {entry.range}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TissueLegend
