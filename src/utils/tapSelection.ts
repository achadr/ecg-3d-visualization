/**
 * Tap selection helpers (touch screens)
 *
 * A live point is about 6 px wide on a phone and moves every second, far below the
 * ~44 px a finger needs. On touch screens a tap therefore selects the point whose
 * on-screen position is the nearest to the finger, within a tolerance radius.
 * These functions hold that logic so it can be tested without WebGL.
 */

export interface ScreenPoint {
  x: number
  y: number
}

/** A pointer press: where and when it happened */
export interface PointerSample extends ScreenPoint {
  time: number
}

/** A tap moves less than this; more is a drag (rotating the heart) */
export const TAP_MAX_MOVE_PX = 10
/** A tap lasts less than this; longer is a press-and-hold */
export const TAP_MAX_DURATION_MS = 500
/** Tolerance around the finger: about half of a 44 px touch target */
export const TAP_RADIUS_PX = 22

/**
 * Tells a tap from a drag: short in distance and in time.
 */
export function isTap(
  down: PointerSample,
  up: PointerSample,
  maxMovePx: number = TAP_MAX_MOVE_PX,
  maxDurationMs: number = TAP_MAX_DURATION_MS
): boolean {
  const moved = Math.hypot(up.x - down.x, up.y - down.y)
  const duration = up.time - down.time
  return moved <= maxMovePx && duration >= 0 && duration <= maxDurationMs
}

/**
 * Returns the item whose projected screen position is nearest to the tap,
 * or null when none is within `maxDistancePx`.
 *
 * @param items - Candidates (the live points)
 * @param tap - Tap position, in pixels relative to the canvas
 * @param project - Screen position of an item, or null when it is not visible (behind the camera)
 * @param maxDistancePx - Tolerance radius
 */
export function findNearestToTap<T>(
  items: readonly T[],
  tap: ScreenPoint,
  project: (item: T) => ScreenPoint | null,
  maxDistancePx: number = TAP_RADIUS_PX
): T | null {
  let best: T | null = null
  let bestDistance = maxDistancePx
  for (const item of items) {
    const screen = project(item)
    if (!screen) continue
    const distance = Math.hypot(screen.x - tap.x, screen.y - tap.y)
    if (distance <= bestDistance) {
      best = item
      bestDistance = distance
    }
  }
  return best
}

/**
 * Converts normalized device coordinates (-1..1, from Vector3.project) to canvas pixels.
 * Returns null for a point outside the camera's depth range (behind it or too far).
 */
export function ndcToScreen(
  ndc: { x: number; y: number; z: number },
  width: number,
  height: number
): ScreenPoint | null {
  if (ndc.z < -1 || ndc.z > 1) return null
  return {
    x: ((ndc.x + 1) / 2) * width,
    y: ((1 - ndc.y) / 2) * height,
  }
}
