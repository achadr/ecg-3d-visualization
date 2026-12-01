import type { ElectrophysiologyPoint } from '../types/electrophysiology'
import PointDataDisplay from './PointDataDisplay'
import './CoordinatesDisplay.css'

interface CoordinatesDisplayProps {
  point: ElectrophysiologyPoint | null
  onPin?: () => void
  onDeselect?: () => void
  /** 'panel' (desktop, default): floating panel top right. 'sheet' (phone): bottom sheet. */
  variant?: 'panel' | 'sheet'
}

/**
 * CoordinatesDisplay Component
 * Displays information about a selected electrophysiology data point
 * including position, voltage, and tissue type
 *
 * @param point - The selected point to display (null if no selection)
 * @param onPin - Optional callback to pin the selected point
 * @param onDeselect - Optional callback to deselect the current point
 * @param variant - Floating panel (desktop) or bottom sheet (phone)
 */
function CoordinatesDisplay({ point, onPin, onDeselect, variant = 'panel' }: CoordinatesDisplayProps) {
  if (!point) return null

  const isSheet = variant === 'sheet'

  return (
    <div
      className={isSheet ? 'coordinates-panel coordinates-sheet' : 'coordinates-panel'}
      role={isSheet ? 'dialog' : undefined}
      aria-label={isSheet ? `Point #${point.id}` : undefined}
    >
      {isSheet && <div className="sheet-handle" aria-hidden="true" />}
      <h3>Point #{point.id}</h3>
      <PointDataDisplay point={point} compact={isSheet} />
      <div className="button-group">
        {onPin && <button onClick={onPin} className="btn-pin">Pin</button>}
        {onDeselect && <button onClick={onDeselect} className="btn-deselect">Deselect</button>}
      </div>
    </div>
  )
}

export default CoordinatesDisplay
