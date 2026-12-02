import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, act, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ElectrophysiologyPoint } from '../types/electrophysiology'
import { MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY } from '../constants/layout'
import { HINT_TEXT_MOUSE, HINT_TEXT_TOUCH } from '../constants/onboarding'

// uPlot draws on a <canvas>, which the test DOM cannot do
vi.mock('uplot', () => ({
  default: vi.fn(function (this: Record<string, unknown>) {
    this.setData = vi.fn()
    this.destroy = vi.fn()
  }),
}))
vi.mock('uplot/dist/uPlot.min.css', () => ({}))

// The WebGL scene is replaced by a stub that keeps the props App gives it,
// so a test can "tap" or "hover" a point the way the 3D scene would.
type SceneProps = {
  onSelectPoint?: (point: ElectrophysiologyPoint) => void
  onHoverPoint?: (point: ElectrophysiologyPoint | null) => void
  hoveredPoint?: ElectrophysiologyPoint | null
  tapToSelect?: boolean
}
const scene = vi.hoisted(() => ({ props: {} as SceneProps }))
vi.mock('../components/Scene3D', () => ({
  default: (props: SceneProps) => {
    scene.props = props
    return <div data-testid="scene" />
  },
}))

import App from '../App'

const point: ElectrophysiologyPoint = {
  id: '7',
  timestamp: 1,
  position: { x: 0.5, y: -0.25, z: 1 },
  voltage: 2.1,
  type: 'healthy',
}

/** Makes window.matchMedia match only the given queries */
function mockMedia(matching: string[]) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('App layout', () => {
  const original = window.matchMedia

  afterEach(() => {
    window.matchMedia = original
    localStorage.clear()
  })

  it('desktop: centred ECG monitor and the floating point panel', () => {
    mockMedia([])
    const { container } = render(<App />)
    expect(screen.getByTestId('ecg-monitor')).not.toHaveAttribute('data-layout')

    act(() => scene.props.onSelectPoint?.(point))
    expect(container.querySelector('.mobile-bottom')).not.toBeInTheDocument()
    expect(screen.getByText('Point #7')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('desktop with a mouse: hovering a point freezes it', () => {
    mockMedia([])
    render(<App />)
    act(() => scene.props.onHoverPoint?.(point))
    expect(scene.props.hoveredPoint).toEqual(point)
  })

  it('phone: ECG strip, and a tapped point opens the bottom sheet', () => {
    mockMedia([MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY])
    const { container } = render(<App />)
    expect(screen.getByTestId('ecg-monitor')).toHaveAttribute('data-layout', 'compact')

    act(() => scene.props.onSelectPoint?.(point))
    const sheet = screen.getByRole('dialog', { name: 'Point #7' })
    expect(container.querySelector('.mobile-bottom')).toContainElement(sheet)
  })

  it('phone: Pin turns the point into a chip, Deselect closes the sheet', async () => {
    const user = userEvent.setup()
    mockMedia([MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY])
    render(<App />)

    act(() => scene.props.onSelectPoint?.(point))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Pin' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '#7 2.10 mV' })).toBeInTheDocument()

    act(() => scene.props.onSelectPoint?.({ ...point, id: '8', timestamp: 2 }))
    await user.click(screen.getByRole('button', { name: 'Deselect' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('touch screen: a tap\'s pointer-over does not freeze a hovered point', () => {
    mockMedia([MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY])
    render(<App />)
    act(() => scene.props.onHoverPoint?.(point))
    expect(scene.props.hoveredPoint).toBeNull()
  })

  it('turns on tap-to-select (nearest point) on touch screens only', () => {
    mockMedia([TOUCH_MEDIA_QUERY])
    const { unmount } = render(<App />)
    expect(scene.props.tapToSelect).toBe(true)
    unmount()

    mockMedia([])
    render(<App />)
    expect(scene.props.tapToSelect).toBe(false)
  })
})

describe('App legend and first-visit hint', () => {
  const original = window.matchMedia

  afterEach(() => {
    window.matchMedia = original
    localStorage.clear()
  })

  it('desktop: legend panel and the mouse hint on a first visit', () => {
    mockMedia([])
    const { container } = render(<App />)
    expect(container.querySelector('.tissue-legend-panel')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(HINT_TEXT_MOUSE)
  })

  it('phone: legend row under the ECG strip and the touch hint at the bottom', () => {
    mockMedia([MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY])
    const { container } = render(<App />)
    const legend = screen.getByRole('list', { name: 'Tissue by voltage' })
    expect(legend).toHaveClass('tissue-legend-row')
    // Right after the strip, in the same fixed column
    expect(screen.getByTestId('ecg-monitor').nextElementSibling).toBe(legend)
    expect(container.querySelector('.mobile-bottom')).toContainElement(screen.getByRole('status'))
    expect(screen.getByRole('status')).toHaveTextContent(HINT_TEXT_TOUCH)
  })

  it('✕ hides the hint, and it stays hidden after a reload', async () => {
    mockMedia([])
    const first = render(<App />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Dismiss hint' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    first.unmount()

    render(<App />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('selecting a first point hides the hint for good', () => {
    mockMedia([])
    const first = render(<App />)
    act(() => scene.props.onSelectPoint?.(point))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    first.unmount()

    render(<App />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
