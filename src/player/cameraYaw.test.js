import { describe, it, expect } from 'vitest'
import { Euler, Quaternion } from 'three'
import { yawFromQuaternion } from './cameraYaw.js'

// Build a camera orientation the way PointerLockControls does: a 'YXZ' Euler
// (yaw about Y, then pitch about X). Euler component order is (x=pitch, y=yaw, z=0).
function camQuat(yaw, pitch) {
  return new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'))
}

describe('yawFromQuaternion', () => {
  it('recovers yaw when looking level (pitch 0)', () => {
    expect(yawFromQuaternion(camQuat(0.7, 0))).toBeCloseTo(0.7)
    expect(yawFromQuaternion(camQuat(-1.9, 0))).toBeCloseTo(-1.9)
  })

  // The regression: yaw MUST be independent of pitch. The original bug read the
  // yaw via a default 'XYZ' decomposition, which skews with pitch and made the
  // player walk at an angle whenever looking up or down.
  it('recovers true yaw even at steep pitch', () => {
    expect(yawFromQuaternion(camQuat(0.7, 0.6))).toBeCloseTo(0.7)
    expect(yawFromQuaternion(camQuat(-1.2, -0.5))).toBeCloseTo(-1.2)
    expect(yawFromQuaternion(camQuat(Math.PI / 2, 0.7))).toBeCloseTo(Math.PI / 2)
  })

  // Guard rail documenting the defect: a naive 'XYZ' decomposition of the same
  // quaternion is NOT pitch-independent, so it must diverge from the true yaw.
  it('diverges from a naive XYZ decomposition at nonzero pitch (documents the bug)', () => {
    const q = camQuat(Math.PI / 2, 0.5)
    const naiveXyzYaw = new Euler().setFromQuaternion(q, 'XYZ').y // pre-fix behavior
    expect(yawFromQuaternion(q)).toBeCloseTo(Math.PI / 2)
    expect(Math.abs(naiveXyzYaw - Math.PI / 2)).toBeGreaterThan(0.1)
  })
})
