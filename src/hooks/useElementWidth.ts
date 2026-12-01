import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * Returns the current content width of an element, in whole pixels.
 * Follows resizes with a ResizeObserver when the browser has one.
 *
 * @param ref - The element to measure
 * @param fallback - Width returned before the first measure (or when the element has no width)
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>, fallback: number): number {
  const [width, setWidth] = useState(fallback)

  useLayoutEffect(() => {
    const element = ref.current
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
  }, [ref, fallback])

  return width
}
