import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFirstVisitHint, type HintStorage } from '../hooks/useFirstVisitHint'
import { HINT_STORAGE_KEY } from '../constants/onboarding'

/** In-memory storage that survives a "reload" (a new hook instance) */
function memoryStorage(initial: Record<string, string> = {}): HintStorage & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value
    },
  }
}

describe('useFirstVisitHint', () => {
  it('shows the hint on the first visit', () => {
    const { result } = renderHook(() => useFirstVisitHint(memoryStorage()))
    expect(result.current.visible).toBe(true)
  })

  it('hides the hint once dismissed and remembers it', () => {
    const storage = memoryStorage()
    const { result } = renderHook(() => useFirstVisitHint(storage))

    act(() => result.current.dismiss())
    expect(result.current.visible).toBe(false)
    expect(storage.data[HINT_STORAGE_KEY]).toBe('1')
  })

  it('stays hidden after a reload', () => {
    const storage = memoryStorage()
    const first = renderHook(() => useFirstVisitHint(storage))
    act(() => first.result.current.dismiss())
    first.unmount()

    const reloaded = renderHook(() => useFirstVisitHint(storage))
    expect(reloaded.result.current.visible).toBe(false)
  })

  it('shows again when nothing was stored (another browser, cleared storage)', () => {
    const { result } = renderHook(() => useFirstVisitHint(memoryStorage({ other: 'x' })))
    expect(result.current.visible).toBe(true)
  })

  it('works without storage: hidden for this visit, shown again on the next', () => {
    const first = renderHook(() => useFirstVisitHint(null))
    act(() => first.result.current.dismiss())
    expect(first.result.current.visible).toBe(false)
    first.unmount()

    expect(renderHook(() => useFirstVisitHint(null)).result.current.visible).toBe(true)
  })

  it('does not break when storage throws (blocked or full)', () => {
    const broken: HintStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('full')
      },
    }
    const { result } = renderHook(() => useFirstVisitHint(broken))
    expect(result.current.visible).toBe(true)

    act(() => result.current.dismiss())
    expect(result.current.visible).toBe(false)
  })

  it('uses localStorage by default', () => {
    localStorage.removeItem(HINT_STORAGE_KEY)
    const { result } = renderHook(() => useFirstVisitHint())
    act(() => result.current.dismiss())
    expect(localStorage.getItem(HINT_STORAGE_KEY)).toBe('1')
    localStorage.removeItem(HINT_STORAGE_KEY)
  })
})
