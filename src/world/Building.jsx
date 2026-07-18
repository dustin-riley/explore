// src/world/Building.jsx
import { Text } from '@react-three/drei'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { useStore } from '../state/store.js'

const WIDTH = 4
const HEIGHT = 3
const DEPTH = 4
// Sensor zone: a ring around the building the player can walk into to trigger.
const SENSOR_HALF = 4.5 // half-extent (x,z) of the trigger cuboid

export default function Building({ site, position }) {
  const [x, z] = position
  const setNearby = useStore((s) => s.setNearbyBuilding)

  return (
    <group position={[x, 0, z]}>
      {/* Solid building: fixed body the player collides with. */}
      <RigidBody type="fixed" colliders={false}>
        <mesh position={[0, HEIGHT / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WIDTH, HEIGHT, DEPTH]} />
          <meshStandardMaterial color={site.color} />
        </mesh>
        <CuboidCollider args={[WIDTH / 2, HEIGHT / 2, DEPTH / 2]} position={[0, HEIGHT / 2, 0]} />
      </RigidBody>

      {/* Floating name label above the building. */}
      <Text position={[0, HEIGHT + 0.8, 0]} fontSize={0.6} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000000">
        {site.name}
      </Text>

      {/* Invisible proximity sensor. Only the player (isPlayer userData) triggers it. */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          sensor
          args={[SENSOR_HALF, HEIGHT / 2, SENSOR_HALF]}
          position={[0, HEIGHT / 2, 0]}
          onIntersectionEnter={({ other }) => {
            // `other.rigidBody` is the rapier body; the RigidBody `userData` prop
            // is stored there (NOT on `other.rigidBodyObject`, the Three.js object).
            if (other.rigidBody?.userData?.isPlayer) setNearby(site.id)
          }}
          onIntersectionExit={({ other }) => {
            // Clear only if we still own the prompt, so overlapping zones hand
            // off without flickering to null.
            if (other.rigidBody?.userData?.isPlayer &&
                useStore.getState().nearbyBuilding === site.id) {
              setNearby(null)
            }
          }}
        />
      </RigidBody>
    </group>
  )
}
