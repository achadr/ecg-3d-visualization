import { useCallback, useState } from 'react'
import { HINT_STORAGE_KEY } from '../constants/onboarding'

/** The part of the Storage API the hook needs (localStorage, or a fake in tests) */
export type HintStorage = Pick<Storage, 'getItem' | 'setItem'>

/** localStorage when the browser allows it; null when it is blocked (some private modes) */
function defaultStorage(): HintStorage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function readDismissed(storage: HintStorage | null): boolean {
  try {
    return storage?.getItem(HINT_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export interface UseFirstVisitHintReturn {
  /** True until the hint is dismissed, on this visit or a previous one */
  visible: boolean
  /** Hides the hint and remembers it for the next visits */
  dismiss: () => void
}

/**
 * Shows a hint on the first visit only.
 *
 * Once dismissed (✕, or the first point selection), the choice is saved in storage
 * and the hint stays hidden after a reload. If storage is blocked, the hint still
 * hides for the current visit and simply shows again on the next one.
 *
 * @param storage - Where to remember the choice (default: localStorage)
 */
export function useFirstVisitHint(storage: HintStorage | null = defaultStorage()): UseFirstVisitHintReturn {
  const [dismissed, setDismissed] = useState(() => readDismissed(storage))

  const dismiss = useCallback(() => {
    setDismissed(true)
    try {
      storage?.setItem(HINT_STORAGE_KEY, '1')
    } catch {
      // Storage full or blocked: hidden for this visit only
    }
  }, [storage])

  return { visible: !dismissed, dismiss }
}
