import { describe, it, expect } from 'vitest'
import { getCameraDistance } from '../utils/camera'
import { CAMERA_FOV, CAMERA_POSITION_Z } from '../constants/visualization'
import { SCENE_FIT_HALF_WIDTH } from '../constants/layout'

/** Half-width visible at distance d with the app's vertical FOV */
const visibleHalfWidth = (distance: number, aspect: number) =>
  distance * Math.tan((CAMERA_FOV * Math.PI) / 360) * aspect

describe('getCameraDistance', () => {
  it('keeps the default distance on a landscape (desktop) screen', () => {
    expect(getCameraDistance(1920 / 1080)).toBe(CAMERA_POSITION_Z)
    expect(getCameraDistance(1)).toBe(CAMERA_POSITION_Z)
  })

  it('moves the camera back on a 375 x 812 phone so the scene width fits', () => {
    const aspect = 375 / 812
    const distance = getCameraDistance(aspect)
    expect(distance).toBeGreaterThan(CAMERA_POSITION_Z)
    expect(visibleHalfWidth(distance, aspect)).toBeCloseTo(SCENE_FIT_HALF_WIDTH, 6)
  })

  it('never moves closer than the default distance', () => {
    for (const aspect of [0.3, 0.5, 0.8, 1.2, 3]) {
      expect(getCameraDistance(aspect)).toBeGreaterThanOrEqual(CAMERA_POSITION_Z)
    }
  })

  it('falls back to the default distance for an invalid aspect', () => {
    expect(getCameraDistance(0)).toBe(CAMERA_POSITION_Z)
    expect(getCameraDistance(Number.NaN)).toBe(CAMERA_POSITION_Z)
    expect(getCameraDistance(Infinity)).toBe(CAMERA_POSITION_Z)
  })
})
