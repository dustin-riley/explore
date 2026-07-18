import { Euler } from 'three'

// Reused across frames to avoid per-frame allocation.
const _euler = new Euler(0, 0, 0, 'YXZ')

// Extract the Y-axis yaw (radians) from a camera quaternion, decomposing in the
// same 'YXZ' order PointerLockControls composes with (yaw about Y, then pitch
// about X). Passing the order explicitly makes the result independent of the
// camera's own `rotation.order`, so pitch can never contaminate the yaw the
// player walks along.
export function yawFromQuaternion(quaternion) {
  _euler.setFromQuaternion(quaternion, 'YXZ')
  return _euler.y
}
