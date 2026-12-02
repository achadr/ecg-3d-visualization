import type { TissueType } from '../types/electrophysiology'
import {
  COLOR_BORDER,
  COLOR_HEALTHY,
  COLOR_SCAR,
  VOLTAGE_THRESHOLD_BORDER,
  VOLTAGE_THRESHOLD_SCAR,
} from '../constants/electrophysiologyConfig'

/** One row of the tissue legend */
export interface TissueLegendEntry {
  type: TissueType
  label: string
  color: string
  /** Voltage range, e.g. "0.5–1.5 mV" */
  range: string
  /** Short range for the phone legend, e.g. "0.5–1.5" */
  shortRange: string
}

/**
 * The three tissue types with their colour and voltage range, highest voltage first.
 * Built from the same constants as getColorFromVoltage, so the legend can never
 * disagree with the colours drawn on the heart.
 */
export function getTissueLegend(): TissueLegendEntry[] {
  const scar = VOLTAGE_THRESHOLD_SCAR
  const border = VOLTAGE_THRESHOLD_BORDER
  return [
    { type: 'healthy', label: 'Healthy', color: COLOR_HEALTHY, range: `≥ ${border} mV`, shortRange: `≥${border}` },
    { type: 'border', label: 'Border', color: COLOR_BORDER, range: `${scar}–${border} mV`, shortRange: `${scar}–${border}` },
    { type: 'scar', label: 'Scar', color: COLOR_SCAR, range: `< ${scar} mV`, shortRange: `<${scar}` },
  ]
}
