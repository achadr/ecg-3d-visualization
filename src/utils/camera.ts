import { CAMERA_FOV, CAMERA_POSITION_Z } from '../constants/visualization'
import { SCENE_FIT_HALF_WIDTH } from '../constants/layout'

/**
 * Distance of the camera from the heart so that the scene fits the viewport width.
 *
 * The camera's field of view is vertical, so on a narrow portrait screen (a phone)
 * the visible width shrinks and the heart gets cut on the sides. This moves the
 * camera back just enough to keep `halfWidth` scene units visible horizontally.
 * On landscape screens the default distance already fits and is returned unchanged.
 *
 * @param aspect - Viewport width / height
 * @param halfWidth - Half-width to keep visible, in scene units
 * @param fovDeg - Vertical field of view, in degrees
 * @param minDistance - Default distance, never moved closer than this
 */
export function getCameraDistance(
  aspect: number,
  halfWidth: number = SCENE_FIT_HALF_WIDTH,
  fovDeg: number = CAMERA_FOV,
  minDistance: number = CAMERA_POSITION_Z
): number {
  if (!Number.isFinite(aspect) || aspect <= 0) return minDistance
  const tanHalfFov = Math.tan((fovDeg * Math.PI) / 360)
  const fitDistance = halfWidth / (tanHalfFov * aspect)
  return Math.max(minDistance, fitDistance)
}
