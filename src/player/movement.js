
// Player walk speed in meters/second.
export const SPEED = 5

// Map a set of pressed KeyboardEvent.code strings to a signed local input.
// forward: -1 = into screen (W/Up), +1 = toward camera (S/Down)
// right:   +1 = strafe right (D/Right), -1 = strafe left (A/Left)
export function getMovementInput(keys) {
  let forward = 0
  let right = 0
  if (keys.has('KeyW') || keys.has('ArrowUp')) forward -= 1
  if (keys.has('KeyS') || keys.has('ArrowDown')) forward += 1
  if (keys.has('KeyD') || keys.has('ArrowRight')) right += 1
  if (keys.has('KeyA') || keys.has('ArrowLeft')) right -= 1
  return { forward, right }
}

// Rotate local input (right = +X, forward = -Z) by camera yaw (radians,
// about the Y axis) into a normalized world-space XZ direction.
export function movementVector({ forward, right }, yaw) {
  if (forward === 0 && right === 0) return { x: 0, z: 0 }
  const sin = Math.sin(yaw)
  const cos = Math.cos(yaw)
  // Standard right-handed Y-rotation of the vector (right, forward):
  const x = right * cos + forward * sin
  const z = -right * sin + forward * cos
  const len = Math.hypot(x, z)
  return { x: x / len, z: z / len }
}
