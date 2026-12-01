import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CoordinatesDisplay from '../components/CoordinatesDisplay'
import type { ElectrophysiologyPoint } from '../types/electrophysiology'

const point: ElectrophysiologyPoint = {
  id: '42',
  timestamp: 1000,
  position: { x: 1.24, y: 0.87, z: -0.42 },
  voltage: 0.31,
  type: 'scar',
}

describe('CoordinatesDisplay', () => {
  it('renders nothing without a selected point', () => {
    const { container } = render(<CoordinatesDisplay point={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the floating panel by default (desktop), with one row per coordinate', () => {
    const { container } = render(<CoordinatesDisplay point={point} />)
    const panel = container.querySelector('.coordinates-panel')
    expect(panel).not.toHaveClass('coordinates-sheet')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('x:')).toBeInTheDocument()
  })

  it('shows a bottom sheet in the phone variant, with the coordinates on one row', () => {
    const { container } = render(<CoordinatesDisplay point={point} variant="sheet" />)
    expect(screen.getByRole('dialog', { name: 'Point #42' })).toBeInTheDocument()
    expect(container.querySelector('.coordinates-sheet')).toBeInTheDocument()
    expect(screen.getByText('1.24 · 0.87 · -0.42')).toBeInTheDocument()
    expect(screen.getByText('0.31 mV')).toBeInTheDocument()
    expect(screen.getByText('scar')).toBeInTheDocument()
  })

  it('calls onPin and onDeselect from the bottom sheet buttons', async () => {
    const user = userEvent.setup()
    const onPin = vi.fn()
    const onDeselect = vi.fn()
    render(<CoordinatesDisplay point={point} onPin={onPin} onDeselect={onDeselect} variant="sheet" />)

    await user.click(screen.getByRole('button', { name: 'Pin' }))
    expect(onPin).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Deselect' }))
    expect(onDeselect).toHaveBeenCalledTimes(1)
  })
})
