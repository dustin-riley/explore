# Phase 1: First-Person World — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deployable single-page app where a visitor walks around an empty low-poly world in first person (flat ground, sky, WASD + mouse-look) and cannot leave the play area.

**Architecture:** Client-side R3F (React Three Fiber) app built with Vite. A Rapier physics world holds a capsule player body and four invisible boundary walls. Movement math is extracted into pure, unit-tested functions; the R3F scene wiring is verified by running the dev server. No buildings, no destinations, no backend — those are later phases.

**Tech Stack:** Vite 6, React 19, `three`, `@react-three/fiber` v9, `@react-three/drei` v10, `@react-three/rapier` v2, `zustand` v5, Vitest 3 (unit tests).

## Global Constraints

- **React 19** — required; `@react-three/fiber` v9 depends on it. Do not downgrade React.
- **ESM + `.jsx`** — the project is `"type": "module"`; React components use `.jsx`, pure logic uses `.js`.
- **Install all 3D deps in this phase** — `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `zustand` — even though buildings arrive in Phase 2. The player is built on Rapier now so it is not rewritten later.
- **Dependency versions** — install latest compatible (`npm install <pkg>@latest`); do not hand-pin. Record resolved versions in the commit.
- **Deploy target** — Vercel (static Vite build), matching Dustin's other apps. `dist/` is the build output.
- **Units** — world is metric: 1 unit = 1 meter. Player eye height 1.6 m, move speed 5 m/s.

---

### Task 1: Scaffold the Vite + React project

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `.gitignore`
- Delete: any Vite starter boilerplate not used (`src/App.css`, `src/assets/`, default `src/index.css` contents)

**Interfaces:**
- Produces: a running dev server at `http://localhost:5173` rendering a full-viewport black `<canvas>` from an R3F `<Canvas>`.

- [ ] **Step 1: Scaffold with Vite into the current directory**

Run (the `explore/` repo already exists and is git-initialized with the `docs/` spec):
```bash
npm create vite@latest . -- --template react
```
When prompted about the non-empty directory, choose **"Ignore files and continue"** (it will not touch `docs/` or `.git/`).

- [ ] **Step 2: Install runtime dependencies**

```bash
npm install three @react-three/fiber@latest @react-three/drei@latest @react-three/rapier@latest zustand@latest
```

- [ ] **Step 3: Install dev/test dependencies**

```bash
npm install -D vitest@latest
```

- [ ] **Step 4: Add the `test` script to `package.json`**

In `package.json`, add to `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Replace `src/App.jsx` with a full-viewport R3F canvas**

```jsx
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
```

- [ ] **Step 6: Simplify `src/main.jsx` and remove starter CSS**

```jsx
// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

Delete `src/App.css` and `src/assets/`. Replace `src/index.css` contents with a minimal reset:
```css
/* src/index.css */
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body, #root { width: 100%; height: 100%; overflow: hidden; }
```
Keep the `import './index.css'` line in `main.jsx` (add it if the template put it elsewhere).

- [ ] **Step 7: Run the dev server and verify**

Run: `npm run dev`
Expected: server starts; opening `http://localhost:5173` shows a full-window sky-blue canvas with no console errors. Stop the server (Ctrl-C).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + R3F project with empty canvas"
```

---

### Task 2: Movement math (pure, unit-tested)

Extract the input→direction logic so it is testable without a browser. This is the one genuinely unit-testable piece of Phase 1; the rest is verified by running.

**Files:**
- Create: `src/player/movement.js`
- Test: `src/player/movement.test.js`

**Interfaces:**
- Produces:
  - `SPEED` — number, meters/second (5).
  - `getMovementInput(keys: Set<string>) => { forward: number, right: number }` — maps a set of pressed `event.code` strings to signed local input. `forward` is `-1` for W/Up (into screen), `+1` for S/Down. `right` is `+1` for D/Right, `-1` for A/Left. `0` when neither/both.
  - `movementVector(input: {forward,right}, yaw: number) => { x: number, z: number }` — rotates local input by camera `yaw` (radians, rotation about the Y axis) into a world XZ direction. Returns length-1 vector, or `{x:0,z:0}` when there is no input.

- [ ] **Step 1: Write the failing tests**

```js
// src/player/movement.test.js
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL — `movement.js` does not exist / exports undefined.

- [ ] **Step 3: Implement `movement.js`**

```js
// src/player/movement.js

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
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS — all cases green.

- [ ] **Step 5: Commit**

```bash
git add src/player/movement.js src/player/movement.test.js
git commit -m "feat: add unit-tested first-person movement math"
```

> **Note for the implementer:** if, once you can walk around (Task 5), left/right or forward/back feels mirrored, flip the corresponding sign in `getMovementInput` (not in the tested rotation math) and update the test expectation to match. The rotation convention itself is correct and normalized.

---

### Task 3: The scene — ground, sky, lights, physics, boundary walls

**Files:**
- Create: `src/world/Scene.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: `<Scene>` — renders the environment and wraps the physics world. It renders `props.children` **inside** the `<Physics>` provider so the Player (Task 4) becomes a physics body. Exposes a module constant `WORLD_HALF = 25` (meters) — the play area is a 50×50 m square centered on origin; boundary walls sit at ±`WORLD_HALF`.

- [ ] **Step 1: Implement `Scene.jsx`**

```jsx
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
```

- [ ] **Step 2: Render `<Scene>` inside the canvas**

```jsx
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
```

- [ ] **Step 3: Run the dev server and verify**

Run: `npm run dev`
Expected: a green ground plane under a blue gradient sky, fading into pale fog at distance. No console errors. (You cannot move yet — that is Task 4.) Stop the server.

- [ ] **Step 4: Commit**

```bash
git add src/world/Scene.jsx src/App.jsx
git commit -m "feat: add ground, sky, fog, physics world, and boundary walls"
```

---

### Task 4: The player — capsule body, camera, mouse-look, walking

**Files:**
- Create: `src/player/Player.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `SPEED`, `getMovementInput`, `movementVector` from `src/player/movement.js`; `<PointerLockControls>` from `@react-three/drei`; `RigidBody`, `CapsuleCollider` from `@react-three/rapier`.
- Produces: `<Player>` — a kinematic-velocity capsule that the drei camera rides. Reads the keyboard, reads camera yaw each frame, and sets the rigid body's horizontal linear velocity while letting gravity own the vertical axis. Camera eye height is 1.6 m above the body center.

- [ ] **Step 1: Implement `Player.jsx`**

```jsx
// src/player/Player.jsx
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import { SPEED, getMovementInput, movementVector } from './movement.js'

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

    // Camera yaw about Y (PointerLockControls rotates the camera).
    const yaw = camera.rotation.y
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
```

- [ ] **Step 2: Render `<Player>` inside `<Scene>`**

```jsx
// src/App.jsx
import { Canvas } from '@react-three/fiber'
import Scene from './world/Scene.jsx'
import Player from './player/Player.jsx'

export default function App() {
  return (
    <Canvas
      shadows
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
      camera={{ fov: 70, position: [0, 1.6, 5] }}
    >
      <Scene>
        <Player />
      </Scene>
    </Canvas>
  )
}
```

- [ ] **Step 3: Run the dev server and verify by walking**

Run: `npm run dev`. In the browser:
- Click the canvas → the mouse is captured (pointer lock); moving the mouse looks around.
- W/A/S/D (and arrow keys) walk in the direction you're facing.
- Walking toward any edge stops you at the invisible wall; you cannot leave or fall off.
- Press `Esc` to release the mouse.

Expected: smooth first-person walking with collision at all four boundaries, no console errors. If strafing or forward feels mirrored, apply the sign-flip note from Task 2.

- [ ] **Step 4: Commit**

```bash
git add src/player/Player.jsx src/App.jsx
git commit -m "feat: add first-person player with mouse-look, walking, and collision"
```

---

### Task 5: Production build + deploy config

**Files:**
- Create: `vercel.json`, `README.md`
- Verify: `npm run build` output

**Interfaces:**
- Produces: a static `dist/` bundle deployable to Vercel; a README documenting run/build/deploy.

- [ ] **Step 1: Verify the production build succeeds**

Run: `npm run build`
Expected: Vite writes `dist/` with no errors. Then `npm run preview` and confirm the built app walks around identically to dev. Stop preview.

- [ ] **Step 2: Add `vercel.json` for a static SPA**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

- [ ] **Step 3: Write `README.md`**

````markdown
# explore — a walkable 3D hub

A first-person low-poly world that launches Dustin's other sites. Built with
React Three Fiber + Vite.

## Develop
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (movement math)
```

## Build & deploy
```bash
npm run build    # -> dist/
npm run preview  # serve the build locally
```
Deployed on Vercel (static build, output `dist/`).

## Status
- [x] Phase 1: first-person world (walk around, collision boundaries)
- [ ] Phase 2: destinations (buildings + redirect)
- [ ] Phase 3: art pass (CC0 assets, dressing)
- [ ] Phase 4: mobile controls + 2D fallback
- [ ] Phase 5: redirect transition
````

- [ ] **Step 4: Confirm `dist/` is git-ignored**

Ensure `.gitignore` (from the Vite template) contains `dist` and `node_modules`. Add them if missing.

- [ ] **Step 5: Commit**

```bash
git add vercel.json README.md .gitignore
git commit -m "chore: add Vercel config and project README"
```

- [ ] **Step 6: Full-suite green check**

Run: `npm test && npm run build`
Expected: tests PASS and build succeeds. Phase 1 is complete.

---

## Definition of Done (Phase 1)

- `npm run dev` → click to capture mouse, walk with WASD/arrows + mouse-look.
- Cannot leave the 50×50 m play area; collides at all four boundaries.
- `npm test` passes (movement math).
- `npm run build` produces a deployable `dist/`.
- Player is built on Rapier, ready for Phase 2 buildings without a rewrite.

## Handoff to Phase 2

Phase 2 (`docs/superpowers/tickets/phase-2-destinations.md`) adds `src/config/sites.js`, placeholder buildings placed from config, proximity trigger zones, the "Press E to enter" HUD, and the `enterSite(url)` same-tab redirect. It builds directly on the `<Scene>`/`<Player>`/`<Physics>` structure from this phase.
