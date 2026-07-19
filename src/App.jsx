// src/App.jsx
import { Canvas } from '@react-three/fiber'
import Scene from './world/Scene.jsx'
import Village from './world/Village.jsx'
import Player from './player/Player.jsx'
import Hud from './ui/Hud.jsx'

export default function App() {
  return (
    <>
      <Canvas
        shadows
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
        camera={{ fov: 70, position: [0, 1.6, 5] }}
      >
        <Scene>
          <Village />
          <Player />
        </Scene>
      </Canvas>
      <Hud />
    </>
  )
}
