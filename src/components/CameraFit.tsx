import { useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { getCameraDistance } from '../utils/camera'

/**
 * CameraFit Component
 * Renders nothing. When the viewport's aspect ratio changes (window resized, phone rotated,
 * DevTools device mode), moves the camera to the distance that fits the heart's width
 * (getCameraDistance), keeping the direction the user rotated it to.
 * Zoom is reset only on such a change, never while the size stays the same.
 */
function CameraFit() {
  const camera = useThree((state) => state.camera)
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)
  const lastAspect = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (width <= 0 || height <= 0) return
    const aspect = width / height
    if (lastAspect.current !== null && Math.abs(aspect - lastAspect.current) < 1e-3) return
    lastAspect.current = aspect
    camera.position.setLength(getCameraDistance(aspect))
    camera.updateProjectionMatrix()
  }, [camera, width, height])

  return null
}

export default CameraFit
