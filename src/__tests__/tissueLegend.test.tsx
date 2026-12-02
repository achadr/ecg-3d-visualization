import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getTissueLegend } from '../utils/tissueLegend'
import { getColorFromVoltage } from '../utils/dataGenerator'
import TissueLegend from '../components/TissueLegend'
import FirstVisitHint from '../components/FirstVisitHint'
import { HINT_TEXT_MOUSE, HINT_TEXT_TOUCH } from '../constants/onboarding'

describe('getTissueLegend', () => {
  it('lists the 3 tissues, highest voltage first, with their thresholds', () => {
    const legend = getTissueLegend()
    expect(legend.map((e) => e.type)).toEqual(['healthy', 'border', 'scar'])
    expect(legend.map((e) => e.range)).toEqual(['≥ 1.5 mV', '0.5–1.5 mV', '< 0.5 mV'])
  })

  it('uses the same colours as the points drawn on the heart', () => {
    const [healthy, border, scar] = getTissueLegend()
    expect(healthy.color).toBe(getColorFromVoltage(2.5))
    expect(border.color).toBe(getColorFromVoltage(1.0))
    expect(scar.color).toBe(getColorFromVoltage(0.2))
  })
})

describe('TissueLegend', () => {
  it('desktop panel: each tissue with its full range', () => {
    render(<TissueLegend />)
    expect(screen.getByText('Tissue · voltage')).toBeInTheDocument()
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual(['Healthy ≥ 1.5 mV', 'Border 0.5–1.5 mV', 'Scar < 0.5 mV'])
  })

  it('phone row: short ranges on one line, tissue names kept for screen readers', () => {
    render(<TissueLegend variant="row" />)
    const list = screen.getByRole('list', { name: 'Tissue by voltage' })
    expect(list).toHaveClass('tissue-legend-row')
    expect(list).toHaveTextContent('≥1.5')
    expect(list).toHaveTextContent('0.5–1.5')
    expect(list).toHaveTextContent('<0.5')
    expect(screen.getByText('Healthy', { exact: false })).toHaveClass('sr-only')
  })
})

describe('FirstVisitHint', () => {
  it('mouse: tells to hover, click and pin', () => {
    render(<FirstVisitHint onDismiss={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent(HINT_TEXT_MOUSE)
  })

  it('touch: tells to tap instead (no hover on touch screens)', () => {
    render(<FirstVisitHint touch onDismiss={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent(HINT_TEXT_TOUCH)
    expect(HINT_TEXT_TOUCH).toMatch(/^Tap/)
  })

  it('calls onDismiss from the ✕ button', async () => {
    const onDismiss = vi.fn()
    render(<FirstVisitHint onDismiss={onDismiss} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Dismiss hint' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
