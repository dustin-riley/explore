import { describe, it, expect } from 'vitest'
import { SPEED, getMovementInput, movementVector } from './movement.js'

describe('getMovementInput', () => {
  it('W / ArrowUp move forward (-1)', () => {
    expect(getMovementInput(new Set(['KeyW'])).forward).toBe(-1)
    expect(getMovementInput(new Set(['ArrowUp'])).forward).toBe(-1)
  })
  it('D / ArrowRight strafe right (+1)', () => {
    expect(getMovementInput(new Set(['KeyD'])).right).toBe(1)
    expect(getMovementInput(new Set(['ArrowRight'])).right).toBe(1)
  })
  it('opposite keys cancel to 0', () => {
    const i = getMovementInput(new Set(['KeyW', 'KeyS', 'KeyA', 'KeyD']))
    expect(i).toEqual({ forward: 0, right: 0 })
  })
  it('no keys is zero', () => {
    expect(getMovementInput(new Set())).toEqual({ forward: 0, right: 0 })
  })
})

describe('movementVector', () => {
  it('returns zero vector with no input', () => {
    expect(movementVector({ forward: 0, right: 0 }, 0)).toEqual({ x: 0, z: 0 })
  })
  it('forward at yaw 0 points down -Z', () => {
    const v = movementVector({ forward: -1, right: 0 }, 0)
    expect(v.x).toBeCloseTo(0)
    expect(v.z).toBeCloseTo(-1)
  })
  it('forward at yaw 90deg points down -X', () => {
    const v = movementVector({ forward: -1, right: 0 }, Math.PI / 2)
    expect(v.x).toBeCloseTo(-1)
    expect(v.z).toBeCloseTo(0)
  })
  it('output is always normalized for diagonal input', () => {
    const v = movementVector({ forward: -1, right: 1 }, 0)
    expect(Math.hypot(v.x, v.z)).toBeCloseTo(1)
  })
  it('SPEED is 5 m/s', () => {
    expect(SPEED).toBe(5)
  })
})
