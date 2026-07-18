// src/App.jsx
import { Canvas } from '@react-three/fiber'
import Scene from './world/Scene.jsx'

export default function App() {
  return (
    <Canvas
      shadows
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
      camera={{ fov: 70, position: [0, 1.6, 5] }}
    >
      <Scene />
    </Canvas>
  )
}
