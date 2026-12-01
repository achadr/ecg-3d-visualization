import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useElementWidth } from '../hooks/useElementWidth'

/** Fake ResizeObserver: keeps the callback so a test can trigger a resize */
const observers: { callback: () => void; disconnect: ReturnType<typeof vi.fn> }[] = []
class FakeResizeObserver {
  disconnect = vi.fn()
  constructor(public callback: () => void) {
    observers.push(this)
  }
  observe() {}
  unobserve() {}
}

/** The measured element can be absent at first, like the phone strip on a desktop load */
function Probe({ fallback = 500, show = true }: { fallback?: number; show?: boolean }) {
  const [ref, width] = useElementWidth<HTMLDivElement>(fallback)
  return (
    <>
      <span data-testid="width">{width}</span>
      {show && <div ref={ref} data-testid="probe" />}
    </>
  )
}

const setClientWidth = (el: HTMLElement, value: number) =>
  Object.defineProperty(el, 'clientWidth', { configurable: true, value })

const stubWidth = (value: number) =>
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => value })

describe('useElementWidth', () => {
  const original = globalThis.ResizeObserver

  afterEach(() => {
    globalThis.ResizeObserver = original
    observers.length = 0
    delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth
  })

  it('returns the fallback when the element has no width yet', () => {
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    render(<Probe fallback={610} />)
    expect(screen.getByTestId('width')).toHaveTextContent('610')
  })

  it('measures the element and follows its resizes', () => {
    stubWidth(363.6)
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    render(<Probe />)
    expect(screen.getByTestId('width')).toHaveTextContent('363')

    setClientWidth(screen.getByTestId('probe'), 700)
    act(() => observers[0].callback())
    expect(screen.getByTestId('width')).toHaveTextContent('700')
  })

  it('starts measuring when the element appears later (desktop → phone switch)', () => {
    stubWidth(351)
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    const { rerender } = render(<Probe fallback={610} show={false} />)
    expect(screen.getByTestId('width')).toHaveTextContent('610')

    rerender(<Probe fallback={610} show />)
    expect(screen.getByTestId('width')).toHaveTextContent('351')
  })

  it('disconnects its observer on unmount', () => {
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    const { unmount } = render(<Probe />)
    unmount()
    expect(observers[0].disconnect).toHaveBeenCalled()
  })
})
