import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PinnedPointsDisplay from '../components/PinnedPointsDisplay'
import type { ElectrophysiologyPoint } from '../types/electrophysiology'

const makePoint = (id: string, voltage: number): ElectrophysiologyPoint => ({
  id,
  timestamp: Number(id),
  position: { x: 0.1, y: 0.2, z: 0.3 },
  voltage,
  type: voltage < 0.5 ? 'scar' : voltage < 1.5 ? 'border' : 'healthy',
})

const pinned = [makePoint('42', 0.31), makePoint('17', 1.92)]

describe('PinnedPointsDisplay', () => {
  it('renders nothing without pinned points', () => {
    const { container } = render(<PinnedPointsDisplay pinnedPoints={[]} onUnpin={vi.fn()} variant="chips" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows one panel per pinned point by default (desktop)', () => {
    render(<PinnedPointsDisplay pinnedPoints={pinned} onUnpin={vi.fn()} />)
    expect(screen.getByText('Pinned #42')).toBeInTheDocument()
    expect(screen.getByText('Pinned #17')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Pinned points' })).not.toBeInTheDocument()
  })

  it('shows one chip per pinned point on a phone, details closed', () => {
    render(<PinnedPointsDisplay pinnedPoints={pinned} onUnpin={vi.fn()} variant="chips" />)
    const list = screen.getByRole('list', { name: 'Pinned points' })
    expect(list.querySelectorAll('li')).toHaveLength(2)
    expect(screen.getByRole('button', { name: '#42 0.31 mV' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Pinned #42')).not.toBeInTheDocument()
  })

  it('tapping a chip opens its details, tapping it again closes them', async () => {
    const user = userEvent.setup()
    render(<PinnedPointsDisplay pinnedPoints={pinned} onUnpin={vi.fn()} variant="chips" />)
    const chip = screen.getByRole('button', { name: '#17 1.92 mV' })

    await user.click(chip)
    expect(chip).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Pinned #17')).toBeInTheDocument()

    await user.click(chip)
    expect(screen.queryByText('Pinned #17')).not.toBeInTheDocument()
  })

  it('unpins with the chip ✕ button', async () => {
    const user = userEvent.setup()
    const onUnpin = vi.fn()
    render(<PinnedPointsDisplay pinnedPoints={pinned} onUnpin={onUnpin} variant="chips" />)

    await user.click(screen.getByRole('button', { name: 'Unpin point #42' }))
    expect(onUnpin).toHaveBeenCalledWith(pinned[0])
  })

  it('unpins from the opened details and closes them', async () => {
    const user = userEvent.setup()
    const onUnpin = vi.fn()
    render(<PinnedPointsDisplay pinnedPoints={pinned} onUnpin={onUnpin} variant="chips" />)

    await user.click(screen.getByRole('button', { name: '#17 1.92 mV' }))
    await user.click(screen.getByRole('button', { name: 'Unpin' }))
    expect(onUnpin).toHaveBeenCalledWith(pinned[1])
    expect(screen.queryByText('Pinned #17')).not.toBeInTheDocument()
  })
})
