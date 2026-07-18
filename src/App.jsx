// src/App.jsx
import { Canvas } from '@react-three/fiber'

export default function App() {
  return (
    <Canvas
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
      camera={{ fov: 70, position: [0, 1.6, 5] }}
    >
      <color attach="background" args={['#87ceeb']} />
    </Canvas>
  )
}
