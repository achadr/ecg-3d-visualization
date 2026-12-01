import { describe, it, expect } from 'vitest'
import {
  isTap,
  findNearestToTap,
  ndcToScreen,
  TAP_MAX_MOVE_PX,
  TAP_MAX_DURATION_MS,
  TAP_RADIUS_PX,
} from '../utils/tapSelection'

describe('isTap', () => {
  const down = { x: 100, y: 100, time: 0 }

  it('accepts a short press that barely moves', () => {
    expect(isTap(down, { x: 104, y: 103, time: 120 })).toBe(true)
  })

  it('rejects a drag (rotating the heart)', () => {
    expect(isTap(down, { x: 100 + TAP_MAX_MOVE_PX + 1, y: 100, time: 120 })).toBe(false)
  })

  it('rejects a long press', () => {
    expect(isTap(down, { x: 100, y: 100, time: TAP_MAX_DURATION_MS + 1 })).toBe(false)
  })

  it('accepts the limits exactly', () => {
    expect(isTap(down, { x: 100 + TAP_MAX_MOVE_PX, y: 100, time: TAP_MAX_DURATION_MS })).toBe(true)
  })
})

describe('findNearestToTap', () => {
  type Item = { id: string; screen: { x: number; y: number } | null }
  const project = (item: Item) => item.screen
  const items: Item[] = [
    { id: 'far', screen: { x: 300, y: 300 } },
    { id: 'near', screen: { x: 112, y: 105 } },
    { id: 'nearer', screen: { x: 104, y: 98 } },
  ]

  it('selects the point nearest to the finger', () => {
    expect(findNearestToTap(items, { x: 100, y: 100 }, project)?.id).toBe('nearer')
  })

  it('selects a point a few pixels away: no need to hit a 6 px dot', () => {
    expect(findNearestToTap([items[1]], { x: 100, y: 100 }, project)?.id).toBe('near')
  })

  it('selects nothing when every point is beyond the tolerance radius', () => {
    const tap = { x: 300 - TAP_RADIUS_PX - 1, y: 300 }
    expect(findNearestToTap([items[0]], tap, project)).toBeNull()
  })

  it('skips points that are not visible (behind the camera)', () => {
    const hidden: Item = { id: 'hidden', screen: null }
    expect(findNearestToTap([hidden, items[1]], { x: 100, y: 100 }, project)?.id).toBe('near')
  })

  it('returns null with no points', () => {
    expect(findNearestToTap([], { x: 0, y: 0 }, project)).toBeNull()
  })
})

describe('ndcToScreen', () => {
  it('maps the centre and the corners of the view to canvas pixels', () => {
    expect(ndcToScreen({ x: 0, y: 0, z: 0 }, 375, 812)).toEqual({ x: 187.5, y: 406 })
    expect(ndcToScreen({ x: -1, y: 1, z: 0 }, 375, 812)).toEqual({ x: 0, y: 0 })
    expect(ndcToScreen({ x: 1, y: -1, z: 0 }, 375, 812)).toEqual({ x: 375, y: 812 })
  })

  it('returns null outside the camera depth range', () => {
    expect(ndcToScreen({ x: 0, y: 0, z: 1.5 }, 375, 812)).toBeNull()
    expect(ndcToScreen({ x: 0, y: 0, z: -1.5 }, 375, 812)).toBeNull()
  })
})
