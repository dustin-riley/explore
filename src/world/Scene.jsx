// src/world/Scene.jsx
import { Sky } from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'

// Half-extent of the square play area, in meters. Play area is 2*WORLD_HALF wide.
export const WORLD_HALF = 25
const WALL_HEIGHT = 10

export default function Scene({ children }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 5]} intensity={1.2} castShadow />

      {/* Sky + distance fog for depth */}
      <Sky sunPosition={[10, 20, 5]} />
      <fog attach="fog" args={['#cfe8f5', 30, 80]} />

      <Physics gravity={[0, -9.81, 0]}>
        {/* Ground: a fixed body with a visible plane and a floor collider */}
        <RigidBody type="fixed" colliders={false}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[WORLD_HALF * 2, WORLD_HALF * 2]} />
            <meshStandardMaterial color="#7cb342" />
          </mesh>
          <CuboidCollider
            args={[WORLD_HALF, 0.1, WORLD_HALF]}
            position={[0, -0.1, 0]}
          />
        </RigidBody>

        {/* Four invisible boundary walls so the player cannot leave */}
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[WORLD_HALF, WALL_HEIGHT, 0.5]} position={[0, WALL_HEIGHT, -WORLD_HALF]} />
          <CuboidCollider args={[WORLD_HALF, WALL_HEIGHT, 0.5]} position={[0, WALL_HEIGHT, WORLD_HALF]} />
          <CuboidCollider args={[0.5, WALL_HEIGHT, WORLD_HALF]} position={[-WORLD_HALF, WALL_HEIGHT, 0]} />
          <CuboidCollider args={[0.5, WALL_HEIGHT, WORLD_HALF]} position={[WORLD_HALF, WALL_HEIGHT, 0]} />
        </RigidBody>

        {children}
      </Physics>
    </>
  )
}
