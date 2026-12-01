import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { ElectrophysiologyPoint } from '../types/electrophysiology'
import { findNearestToTap, isTap, ndcToScreen, type PointerSample } from '../utils/tapSelection'

interface TapToSelectProps {
  /** Points a tap can select (the live points) */
  points: ElectrophysiologyPoint[]
  onSelect?: (point: ElectrophysiologyPoint) => void
}

/**
 * TapToSelect Component (touch screens)
 * Renders nothing. Listens to taps on the canvas and selects the live point whose
 * screen position is nearest to the finger (within TAP_RADIUS_PX), so a 6 px point
 * moving every second can still be tapped. A drag still rotates the heart.
 * The logic lives in utils/tapSelection.ts; this only feeds it the camera projection.
 */
function TapToSelect({ points, onSelect }: TapToSelectProps) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const projected = useMemo(() => new Vector3(), [])

  // Latest values, read by the listeners without re-subscribing every batch
  const pointsRef = useRef(points)
  const onSelectRef = useRef(onSelect)
  pointsRef.current = points
  onSelectRef.current = onSelect

  useEffect(() => {
    let down: PointerSample | null = null

    const sample = (event: PointerEvent): PointerSample => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top, time: event.timeStamp }
    }

    const handleDown = (event: PointerEvent) => {
      down = event.isPrimary ? sample(event) : null
    }

    const handleUp = (event: PointerEvent) => {
      if (!down || !event.isPrimary) return
      const up = sample(event)
      const start = down
      down = null
      if (!isTap(start, up)) return

      const rect = canvas.getBoundingClientRect()
      const nearest = findNearestToTap(pointsRef.current, up, (point) => {
        projected.set(point.position.x, point.position.y, point.position.z).project(camera)
        return ndcToScreen(projected, rect.width, rect.height)
      })
      if (nearest) onSelectRef.current?.(nearest)
    }

    canvas.addEventListener('pointerdown', handleDown)
    canvas.addEventListener('pointerup', handleUp)
    return () => {
      canvas.removeEventListener('pointerdown', handleDown)
      canvas.removeEventListener('pointerup', handleUp)
    }
  }, [canvas, camera, projected])

  return null
}

export default TapToSelect
