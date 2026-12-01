import { useCallback, useLayoutEffect, useState } from 'react'

/**
 * Measures the content width of an element, in whole pixels, and follows its resizes
 * with a ResizeObserver when the browser has one.
 *
 * Returns a callback ref to put on the element: measuring starts whenever the element
 * appears, even if it mounts later than the component (e.g. when the layout switches
 * from desktop to phone after the page has loaded).
 *
 * @param fallback - Width returned while no element is attached (or when it has no width)
 * @returns [ref, width]
 */
export function useElementWidth<T extends HTMLElement = HTMLElement>(
  fallback: number
): [(element: T | null) => void, number] {
  const [element, setElement] = useState<T | null>(null)
  const [width, setWidth] = useState(fallback)

  const ref = useCallback((node: T | null) => setElement(node), [])

  useLayoutEffect(() => {
    if (!element) return

    const measure = () => {
      const measured = Math.floor(element.clientWidth)
      setWidth(measured > 0 ? measured : fallback)
    }
    measure()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element, fallback])

  return [ref, width]
}
