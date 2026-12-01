import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useMediaQuery, useIsMobile, useIsTouch } from '../hooks/useMediaQuery'
import { MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY } from '../constants/layout'

/**
 * Replaces window.matchMedia with a controllable fake:
 * `matching` lists the queries that match, `fire()` simulates a media change.
 */
function mockMatchMedia(matching: string[]) {
  const listeners = new Set<() => void>()
  const state = { matching: new Set(matching) }
  const original = window.matchMedia
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      return state.matching.has(query)
    },
    media: query,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  })) as unknown as typeof window.matchMedia
  return {
    set(queries: string[]) {
      state.matching = new Set(queries)
      listeners.forEach((cb) => cb())
    },
    listeners,
    restore: () => {
      window.matchMedia = original
    },
  }
}

describe('useMediaQuery', () => {
  let mock: ReturnType<typeof mockMatchMedia> | null = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('returns whether the query matches', () => {
    mock = mockMatchMedia(['(max-width: 100px)'])
    expect(renderHook(() => useMediaQuery('(max-width: 100px)')).result.current).toBe(true)
    expect(renderHook(() => useMediaQuery('(min-width: 2000px)')).result.current).toBe(false)
  })

  it('updates when the media query result changes (resize, rotation)', () => {
    mock = mockMatchMedia([])
    const { result } = renderHook(() => useMediaQuery('(orientation: portrait)'))
    expect(result.current).toBe(false)

    act(() => mock!.set(['(orientation: portrait)']))
    expect(result.current).toBe(true)

    act(() => mock!.set([]))
    expect(result.current).toBe(false)
  })

  it('removes its listener on unmount', () => {
    mock = mockMatchMedia([])
    const { unmount } = renderHook(() => useMediaQuery('(orientation: portrait)'))
    expect(mock.listeners.size).toBe(1)
    unmount()
    expect(mock.listeners.size).toBe(0)
  })

  it('useIsMobile follows the mobile breakpoint query (below 768 px)', () => {
    expect(MOBILE_MEDIA_QUERY).toBe('(max-width: 767px)')
    mock = mockMatchMedia([MOBILE_MEDIA_QUERY])
    expect(renderHook(() => useIsMobile()).result.current).toBe(true)
    act(() => mock!.set([]))
    expect(renderHook(() => useIsMobile()).result.current).toBe(false)
  })

  it('useIsTouch follows the no-hover / coarse-pointer query', () => {
    mock = mockMatchMedia([TOUCH_MEDIA_QUERY])
    expect(renderHook(() => useIsTouch()).result.current).toBe(true)
    act(() => mock!.set([]))
    expect(renderHook(() => useIsTouch()).result.current).toBe(false)
  })
})
