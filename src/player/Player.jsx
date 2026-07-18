// src/player/Player.jsx
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import { SPEED, getMovementInput, movementVector } from './movement.js'
import { yawFromQuaternion } from './cameraYaw.js'

const EYE_HEIGHT = 1.6

export default function Player() {
  const body = useRef(null)
  const keys = useRef(new Set())
  const { camera } = useThree()

  // Track pressed keys by KeyboardEvent.code.
  useEffect(() => {
    const down = (e) => keys.current.add(e.code)
    const up = (e) => keys.current.delete(e.code)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useFrame(() => {
    if (!body.current) return

    // Move the camera to the body's position + eye height each frame.
    const pos = body.current.translation()
    camera.position.set(pos.x, pos.y + EYE_HEIGHT, pos.z)

    // Yaw is decomposed from the camera quaternion in 'YXZ' order, so looking
    // up or down never skews the direction the player walks.
    const yaw = yawFromQuaternion(camera.quaternion)
    const input = getMovementInput(keys.current)
    const dir = movementVector(input, yaw)

    // Preserve gravity on Y; drive X/Z from input.
    const vy = body.current.linvel().y
    body.current.setLinvel({ x: dir.x * SPEED, y: vy, z: dir.z * SPEED }, true)
  })

  return (
    <>
      <RigidBody
        ref={body}
        colliders={false}
        mass={1}
        position={[0, 1, 0]}
        enabledRotations={[false, false, false]}
        lockRotations
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>
      <PointerLockControls />
    </>
  )
}
