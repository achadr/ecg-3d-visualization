import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// uPlot draws on a <canvas>, which the test DOM cannot do: record the options it gets
const uplotMock = vi.hoisted(() => {
  const ctor = vi.fn(function (this: Record<string, unknown>) {
    this.setData = vi.fn()
    this.destroy = vi.fn()
  })
  return { ctor }
})
vi.mock('uplot', () => ({ default: uplotMock.ctor }))
vi.mock('uplot/dist/uPlot.min.css', () => ({}))

import { ECGDisplay } from '../components/ECGVisualization/ECGDisplay'
import { MOBILE_ECG_CHART_HEIGHT } from '../constants/layout'

/** Options passed to the last uPlot chart created */
const lastOptions = () => {
  const calls = uplotMock.ctor.mock.calls as unknown as [{ width: number; height: number }][]
  return calls[calls.length - 1][0]
}

const baseProps = () => ({
  buffer: [],
  isStreaming: false,
  progress: 42,
  onStart: vi.fn(),
  onStop: vi.fn(),
  onReset: vi.fn(),
  maxBufferSize: 1000,
})

describe('ECGDisplay', () => {
  it('keeps the desktop layout by default (fixed 610 px chart)', () => {
    uplotMock.ctor.mockClear()
    render(<ECGDisplay {...baseProps()} />)
    expect(screen.getByTestId('ecg-monitor')).not.toHaveAttribute('data-layout')
    expect(screen.getByTitle('Start Monitoring')).toBeInTheDocument()
    const options = lastOptions()
    expect(options.width).toBe(610)
    expect(options.height).toBe(200)
  })

  it('compact (phone): Start, Pause and Reset sit in the header row and work', async () => {
    const user = userEvent.setup()
    const props = baseProps()
    render(<ECGDisplay {...props} compact />)
    expect(screen.getByTestId('ecg-monitor')).toHaveAttribute('data-layout', 'compact')

    await user.click(screen.getByRole('button', { name: 'Start' }))
    expect(props.onStart).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Pause' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(props.onReset).toHaveBeenCalledTimes(1)
  })

  it('compact: Pause is enabled while streaming and Start is disabled', async () => {
    const user = userEvent.setup()
    const props = { ...baseProps(), isStreaming: true }
    render(<ECGDisplay {...props} compact />)
    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(props.onStop).toHaveBeenCalledTimes(1)
  })

  it('compact: shows the buffer progress and a shorter chart', () => {
    uplotMock.ctor.mockClear()
    render(<ECGDisplay {...baseProps()} compact />)
    expect(screen.getByRole('progressbar', { name: 'Buffer' })).toHaveAttribute('aria-valuenow', '42')
    expect(screen.getByText('0 / 1000 · 42%')).toBeInTheDocument()
    const options = lastOptions()
    expect(options.height).toBe(MOBILE_ECG_CHART_HEIGHT)
  })

  it('compact: minimize hides the chart and keeps the controls reachable', async () => {
    const user = userEvent.setup()
    render(<ECGDisplay {...baseProps()} compact />)
    await user.click(screen.getByRole('button', { name: 'Minimize' }))
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Expand' }))
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('sizes the chart to the strip after a desktop → phone switch (no overflow)', () => {
    // The strip measures 363 px: chart = 363 − 2 × 6 (strip padding) − 2 × 6 (chart padding)
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 363 })
    try {
      const props = baseProps()
      const { rerender } = render(<ECGDisplay {...props} />)
      expect(lastOptions().width).toBe(610)

      rerender(<ECGDisplay {...props} compact />)
      expect(lastOptions().width).toBe(339)
    } finally {
      delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth
    }
  })
})
