// src/world/placement.test.js
import { describe, it, expect } from 'vitest'
import { WORLD_HALF } from './constants.js'
import { semicirclePositions } from './placement.js'

describe('semicirclePositions', () => {
  it('returns exactly `count` positions', () => {
    expect(semicirclePositions(3, 12)).toHaveLength(3)
    expect(semicirclePositions(1, 12)).toHaveLength(1)
    expect(semicirclePositions(5, 12)).toHaveLength(5)
  })
  it('returns [x, z] number pairs', () => {
    for (const p of semicirclePositions(3, 12)) {
      expect(p).toHaveLength(2)
      expect(typeof p[0]).toBe('number')
      expect(typeof p[1]).toBe('number')
    }
  })
  it('positions are all distinct', () => {
    const keys = semicirclePositions(5, 12).map(([x, z]) => `${x.toFixed(4)},${z.toFixed(4)}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
  it('every coordinate is inside ±WORLD_HALF', () => {
    for (const [x, z] of semicirclePositions(5, 20)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(WORLD_HALF)
      expect(Math.abs(z)).toBeLessThanOrEqual(WORLD_HALF)
    }
  })
  it('places buildings in front of spawn (negative z)', () => {
    for (const [, z] of semicirclePositions(3, 12)) {
      expect(z).toBeLessThan(0)
    }
  })
})
