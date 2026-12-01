import { useCallback, useSyncExternalStore } from 'react'
import { MOBILE_MEDIA_QUERY, TOUCH_MEDIA_QUERY } from '../constants/layout'

/**
 * Subscribes to a CSS media query and returns whether it currently matches.
 * Re-renders when the result changes (window resized, device rotated).
 * Returns false where matchMedia does not exist.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query]
  )

  const getSnapshot = () =>
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

/** True below the mobile breakpoint (phone layout) */
export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_MEDIA_QUERY)
}

/** True on devices without hover (touch screens): tap replaces hover */
export function useIsTouch(): boolean {
  return useMediaQuery(TOUCH_MEDIA_QUERY)
}
