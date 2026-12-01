import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useRef } from 'react'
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

function Probe({ fallback = 500 }: { fallback?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const width = useElementWidth(ref, fallback)
  return <div ref={ref} data-testid="probe">{width}</div>
}

const setClientWidth = (el: HTMLElement, value: number) =>
  Object.defineProperty(el, 'clientWidth', { configurable: true, value })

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
    expect(screen.getByTestId('probe')).toHaveTextContent('610')
  })

  it('measures the element and follows its resizes', () => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 363.6 })
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    render(<Probe />)
    const probe = screen.getByTestId('probe')
    expect(probe).toHaveTextContent('363')

    setClientWidth(probe, 700)
    act(() => observers[0].callback())
    expect(probe).toHaveTextContent('700')
  })

  it('disconnects its observer on unmount', () => {
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver
    const { unmount } = render(<Probe />)
    unmount()
    expect(observers[0].disconnect).toHaveBeenCalled()
  })
})
