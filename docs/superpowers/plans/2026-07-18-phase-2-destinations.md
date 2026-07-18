# Phase 2 — Destinations (buildings + redirect) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the core loop — placeholder buildings placed from a config array, proximity trigger zones, a "Press E to enter {name}" prompt, and a same-tab redirect — on top of the Phase 1 first-person world.

**Architecture:** `src/config/sites.js` is the single source of truth; `Village.jsx` maps it to self-contained `Building` components positioned by a pure `semicirclePositions` helper. Rapier sensor colliders write `nearbyBuilding` into a tiny zustand store; an HTML `Hud` (Canvas sibling) reads it; pressing `E` routes through the single `enterSite(url)` chokepoint. Two Phase 1 carried-forward fixes (eye-height, blur stuck-key) land in `Player.jsx`.

**Tech Stack:** React 19, React Three Fiber v9, @react-three/drei v10 (`Text`), @react-three/rapier v2 (sensor colliders), zustand v5, Vite, Vitest.

## Global Constraints

- React 19 + R3F v9; static Vite build deployed to Vercel — copied verbatim from the ticket's shared invariants.
- `src/config/sites.js` is the single source of truth for destinations; adding/removing a building means editing only that array.
- All redirects flow through `src/navigation/enterSite.js` — the one chokepoint where Phase 5's transition is later inserted.
- Movement math lives in `src/player/movement.js` and is reused, never duplicated.
- Destinations (final, confirmed): `Blog` → `https://dustinriley.com/`, `Scorigami` → `https://scorigami.dustinriley.com/`, `SyncFit` → `https://syncfit-chi.vercel.app/`.
- Tests run with `npm test -- <path>` (script is `vitest run`). A path arg filters to that file.

## File Structure

- Create `src/navigation/enterSite.js` — the single navigation chokepoint. (Task 1)
- Create `src/config/sites.js` — source-of-truth destinations array. (Task 2)
- Create `src/world/constants.js` — shared world constants (`WORLD_HALF`), extracted so pure/test code needn't import the R3F-heavy `Scene.jsx`. (Task 3)
- Create `src/world/placement.js` — pure `semicirclePositions` helper. (Task 3)
- Create `src/state/store.js` — zustand store: `nearbyBuilding` + `setNearbyBuilding`. (Task 4)
- Create `src/world/Building.jsx` — one destination: box mesh + solid collider + floating `Text` label + sensor zone. (Task 5)
- Create `src/world/Village.jsx` — maps `sites` → `Building`s via `semicirclePositions`. (Task 6)
- Create `src/ui/Hud.jsx` — crosshair + "Press E to enter {name}" overlay. (Task 7)
- Modify `src/world/Scene.jsx` — import `WORLD_HALF` from `constants.js`. (Task 3)
- Modify `src/App.jsx` — render `<Village/>` in `<Scene>`; render `<Hud/>` as a Canvas sibling. (Tasks 6, 7)
- Modify `src/player/Player.jsx` — eye-height fix, blur stuck-key handler, `E`-to-`enterSite` wiring, `isPlayer` userData. (Task 8)

Tests colocated next to their unit (matching the existing `movement.test.js` convention).

---

### Task 1: `enterSite` navigation chokepoint

**Files:**
- Create: `src/navigation/enterSite.js`
- Test: `src/navigation/enterSite.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `enterSite(url, navigate?)` — navigates the same tab to `url`. `navigate` is an injectable function `(url: string) => void` defaulting to a real `window.location.href` assignment; used so tests avoid a real navigation. Later tasks call `enterSite(site.url)` with one argument.

- [ ] **Step 1: Write the failing test**

```js
// src/navigation/enterSite.test.js
import { describe, it, expect, vi } from 'vitest'
import { enterSite } from './enterSite.js'

describe('enterSite', () => {
  it('calls the injected navigate with the exact url', () => {
    const navigate = vi.fn()
    enterSite('https://example.com/', navigate)
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith('https://example.com/')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/navigation/enterSite.test.js`
Expected: FAIL — cannot resolve `./enterSite.js` / `enterSite is not a function`.

- [ ] **Step 3: Write minimal implementation**

```js
// src/navigation/enterSite.js

// The single navigation chokepoint. Every redirect flows through here so the
// Phase 5 transition can later play before navigation happens — insert it here
// and nothing else changes. `navigate` is injectable for tests.
export function enterSite(url, navigate = (u) => { window.location.href = u }) {
  navigate(url)
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/navigation/enterSite.test.js`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add src/navigation/enterSite.js src/navigation/enterSite.test.js
git commit -m "feat: add enterSite navigation chokepoint"
```

---

### Task 2: `sites.js` config + shape validation

**Files:**
- Create: `src/config/sites.js`
- Test: `src/config/sites.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `sites` — array of `{ id, name, url, model, position, color }`. `id`/`name` are non-empty strings, `url` is an absolute `https://` URL, `model` is `null` this phase, `position` is `undefined` (positions are computed in Task 3), `color` is a hex string. Consumed by `Village` (Task 6), `Hud` (Task 7), and the `E` handler (Task 8).

- [ ] **Step 1: Write the failing test**

```js
// src/config/sites.test.js
import { describe, it, expect } from 'vitest'
import { sites } from './sites.js'

describe('sites config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(sites)).toBe(true)
    expect(sites.length).toBeGreaterThan(0)
  })
  it('every entry has a non-empty id and name', () => {
    for (const s of sites) {
      expect(typeof s.id).toBe('string')
      expect(s.id.length).toBeGreaterThan(0)
      expect(typeof s.name).toBe('string')
      expect(s.name.length).toBeGreaterThan(0)
    }
  })
  it('every url is an absolute https URL', () => {
    for (const s of sites) {
      expect(s.url).toMatch(/^https:\/\/.+/)
      expect(() => new URL(s.url)).not.toThrow()
    }
  })
  it('ids are unique', () => {
    const ids = sites.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/config/sites.test.js`
Expected: FAIL — cannot resolve `./sites.js`.

- [ ] **Step 3: Write minimal implementation**

```js
// src/config/sites.js

// Single source of truth for destinations. Add or remove a building by editing
// this array — no engine code changes. `model` is null this phase (placeholder
// boxes); positions are computed by src/world/placement.js, not stored here.
export const sites = [
  { id: 'blog',      name: 'Blog',      url: 'https://dustinriley.com/',           model: null, color: '#e07a5f' },
  { id: 'scorigami', name: 'Scorigami', url: 'https://scorigami.dustinriley.com/', model: null, color: '#3d9970' },
  { id: 'syncfit',   name: 'SyncFit',   url: 'https://syncfit-chi.vercel.app/',    model: null, color: '#4a6fa5' },
]
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/config/sites.test.js`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add src/config/sites.js src/config/sites.test.js
git commit -m "feat: add sites config as destination source of truth"
```

---

### Task 3: World constant extraction + `semicirclePositions` helper

**Files:**
- Create: `src/world/constants.js`
- Create: `src/world/placement.js`
- Create: `src/world/placement.test.js`
- Modify: `src/world/Scene.jsx:5-6` (replace the local `WORLD_HALF` definition with an import + re-export)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `WORLD_HALF` (number) from `constants.js` — half-extent of the square play area.
  - `semicirclePositions(count, radius)` from `placement.js` — returns an array of `count` distinct `[x, z]` pairs on an arc in front of spawn (spawn faces `-Z`), every coordinate within `±WORLD_HALF`. Consumed by `Village` (Task 6).

- [ ] **Step 1: Write the failing test**

```js
// src/world/placement.test.js
import { describe, it, expect } from 'vitest'
import { WORLD_HALF } from './constants.js'
import { semicirclePositions } from './placement.js'

describe('semicirclePositions', () => {
  it('returns exactly `count` positions', () => {
    expect(semicirclePositions(3, 12)).toHaveLength(3)
    expect(semicirclePositions(1, 12)).toHaveLength(1)
    expect(semicirclePositions(5, 12)).toHaveLength(5)
  })
  it('returns [x, z] number pairs', () => {
    for (const p of semicirclePositions(3, 12)) {
      expect(p).toHaveLength(2)
      expect(typeof p[0]).toBe('number')
      expect(typeof p[1]).toBe('number')
    }
  })
  it('positions are all distinct', () => {
    const keys = semicirclePositions(5, 12).map(([x, z]) => `${x.toFixed(4)},${z.toFixed(4)}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
  it('every coordinate is inside ±WORLD_HALF', () => {
    for (const [x, z] of semicirclePositions(5, 20)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(WORLD_HALF)
      expect(Math.abs(z)).toBeLessThanOrEqual(WORLD_HALF)
    }
  })
  it('places buildings in front of spawn (negative z)', () => {
    for (const [, z] of semicirclePositions(3, 12)) {
      expect(z).toBeLessThan(0)
    }
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/world/placement.test.js`
Expected: FAIL — cannot resolve `./constants.js` / `./placement.js`.

- [ ] **Step 3: Create the constants module**

```js
// src/world/constants.js

// Half-extent of the square play area, in meters. Play area is 2*WORLD_HALF wide.
export const WORLD_HALF = 25
```

- [ ] **Step 4: Write the placement helper**

```js
// src/world/placement.js
import { WORLD_HALF } from './constants.js'

// Angular spread of the fan, in radians (~120° total), centered on straight-ahead.
const HALF_ARC = (Math.PI / 180) * 60

// Place `count` buildings on an arc of the given radius, fanned across the front
// of spawn (spawn looks down -Z). Returns distinct [x, z] pairs. A single
// building sits straight ahead; multiple fan evenly from -HALF_ARC to +HALF_ARC.
export function semicirclePositions(count, radius) {
  const r = Math.min(radius, WORLD_HALF - 2) // keep buildings off the boundary
  const out = []
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const theta = -HALF_ARC + t * (2 * HALF_ARC)
    const x = r * Math.sin(theta)
    const z = -r * Math.cos(theta)
    out.push([x, z])
  }
  return out
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- src/world/placement.test.js`
Expected: PASS (5 tests).

- [ ] **Step 6: Point `Scene.jsx` at the shared constant**

In `src/world/Scene.jsx`, replace the local definition (currently around lines 5-6):

```js
// Half-extent of the square play area, in meters. Play area is 2*WORLD_HALF wide.
export const WORLD_HALF = 25
const WALL_HEIGHT = 10
```

with an import that re-exports it (so any existing `import { WORLD_HALF } from './Scene.jsx'` keeps working):

```js
import { WORLD_HALF } from './constants.js'

export { WORLD_HALF }
const WALL_HEIGHT = 10
```

The `import { Sky }` and `import { Physics, ... }` lines at the top of `Scene.jsx` stay unchanged; add the `constants.js` import beneath them.

- [ ] **Step 7: Verify the full suite still passes and the build works**

Run: `npm test`
Expected: PASS (all suites: movement, cameraYaw, enterSite, sites, placement).

Run: `npm run build`
Expected: build succeeds, `dist/` emitted.

- [ ] **Step 8: Commit**

```bash
git add src/world/constants.js src/world/placement.js src/world/placement.test.js src/world/Scene.jsx
git commit -m "feat: add semicircle placement helper; extract WORLD_HALF constant"
```

---

### Task 4: zustand proximity store

**Files:**
- Create: `src/state/store.js`
- Test: `src/state/store.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `useStore` — a zustand hook. State: `nearbyBuilding` (site `id` string or `null`, initially `null`) and `setNearbyBuilding(id)`. Read in React via `useStore((s) => s.nearbyBuilding)` and outside React via `useStore.getState()`. Consumed by `Building` (Task 5), `Hud` (Task 7), and the `E` handler (Task 8).

- [ ] **Step 1: Write the failing test**

```js
// src/state/store.test.js
import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from './store.js'

describe('proximity store', () => {
  beforeEach(() => useStore.setState({ nearbyBuilding: null }))

  it('starts with no nearby building', () => {
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })
  it('setNearbyBuilding sets and clears the id', () => {
    useStore.getState().setNearbyBuilding('blog')
    expect(useStore.getState().nearbyBuilding).toBe('blog')
    useStore.getState().setNearbyBuilding(null)
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/state/store.test.js`
Expected: FAIL — cannot resolve `./store.js`.

- [ ] **Step 3: Write minimal implementation**

```js
// src/state/store.js
import { create } from 'zustand'

// Tiny shared UI state: which building the player is currently near (or null).
export const useStore = create((set) => ({
  nearbyBuilding: null,
  setNearbyBuilding: (id) => set({ nearbyBuilding: id }),
}))
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/state/store.test.js`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/state/store.js src/state/store.test.js
git commit -m "feat: add zustand proximity store"
```

---

### Task 5: `Building.jsx` — box + collider + label + sensor

**Files:**
- Create: `src/world/Building.jsx`

No unit test — R3F rendering and sensor triggering are verified by running the dev server (per the ticket). Adjacent pure logic is already covered by Tasks 2–4.

**Interfaces:**
- Consumes: `useStore` (Task 4); a `site` prop (`{ id, name, color }` from Task 2) and a `position` prop (`[x, z]` from Task 3).
- Produces: `<Building site={...} position={[x, z]} />` — a solid, labeled, proximity-triggering destination. Consumed by `Village` (Task 6).

Building dimensions (human scale, matched to the corrected ~1.6 m eye height from Task 8): width `4`, height `3`, depth `4`. The mesh is centered at `y = height/2` so it rests on the ground. The sensor is a wider/taller invisible cuboid around the entrance.

- [ ] **Step 1: Write the component**

```jsx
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
```

- [ ] **Step 2: Verify it compiles (build)**

Run: `npm run build`
Expected: build succeeds with no unresolved-import or syntax errors. (Full in-world behavior is verified in Task 6 once buildings are placed.)

- [ ] **Step 3: Commit**

```bash
git add src/world/Building.jsx
git commit -m "feat: add Building with collider, label, and proximity sensor"
```

---

### Task 6: `Village.jsx` — place buildings from config

**Files:**
- Create: `src/world/Village.jsx`
- Modify: `src/App.jsx` (render `<Village/>` inside `<Scene>`, alongside `<Player/>`)

**Interfaces:**
- Consumes: `sites` (Task 2), `semicirclePositions` (Task 3), `Building` (Task 5).
- Produces: `<Village/>` — renders one `<Building>` per `sites` entry at computed positions. Rendered inside `<Physics>` (i.e. as a child of `<Scene>`).

- [ ] **Step 1: Write the component**

```jsx
// src/world/Village.jsx
import { sites } from '../config/sites.js'
import { semicirclePositions } from './placement.js'
import Building from './Building.jsx'

// Radius of the arc buildings are placed on, in meters.
const RADIUS = 12

export default function Village() {
  const positions = semicirclePositions(sites.length, RADIUS)
  return (
    <>
      {sites.map((site, i) => (
        <Building key={site.id} site={site} position={positions[i]} />
      ))}
    </>
  )
}
```

- [ ] **Step 2: Render Village in the scene**

In `src/App.jsx`, add the import and place `<Village/>` next to `<Player/>` inside `<Scene>`:

```jsx
// src/App.jsx
import { Canvas } from '@react-three/fiber'
import Scene from './world/Scene.jsx'
import Village from './world/Village.jsx'
import Player from './player/Player.jsx'

export default function App() {
  return (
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
  )
}
```

- [ ] **Step 3: Verify buildings appear and are solid (dev server)**

Run: `npm run dev`, open http://localhost:5173, click to capture the mouse.
Expected: three colored boxes fanned ahead of spawn, each with its name floating above it (Blog / Scorigami / SyncFit). Walking into a box stops you — you cannot pass through it. (The prompt is not wired yet; that's Task 7.)

- [ ] **Step 4: Commit**

```bash
git add src/world/Village.jsx src/App.jsx
git commit -m "feat: place buildings from config via Village"
```

---

### Task 7: `Hud.jsx` — crosshair + enter prompt

**Files:**
- Create: `src/ui/Hud.jsx`
- Modify: `src/App.jsx` (wrap `<Canvas>` and `<Hud/>` as siblings)

**Interfaces:**
- Consumes: `useStore` (Task 4), `sites` (Task 2).
- Produces: `<Hud/>` — an HTML overlay (outside the Canvas) showing a center crosshair always, and "Press E to enter {name}" when `nearbyBuilding` is set.

- [ ] **Step 1: Write the component**

```jsx
// src/ui/Hud.jsx
import { useStore } from '../state/store.js'
import { sites } from '../config/sites.js'

const overlay = {
  position: 'fixed', inset: 0, pointerEvents: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'system-ui, sans-serif',
}

export default function Hud() {
  const nearbyBuilding = useStore((s) => s.nearbyBuilding)
  const site = nearbyBuilding ? sites.find((s) => s.id === nearbyBuilding) : null

  return (
    <div style={overlay}>
      {/* Crosshair */}
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 2px rgba(0,0,0,0.6)' }} />
      {/* Enter prompt */}
      {site && (
        <div style={{
          position: 'absolute', bottom: '18%', padding: '10px 18px',
          background: 'rgba(0,0,0,0.65)', color: '#fff', borderRadius: 8,
          fontSize: 18, letterSpacing: 0.2,
        }}>
          Press <strong>E</strong> to enter {site.name}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Mount Hud as a Canvas sibling**

In `src/App.jsx`, wrap the Canvas and Hud in a fragment (HTML cannot live inside `<Canvas>`):

```jsx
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
```

- [ ] **Step 3: Verify the crosshair shows (dev server)**

Run: `npm run dev`, open http://localhost:5173.
Expected: a small dot crosshair is centered on screen. (The prompt still won't toggle until the sensor detects the player — the player gets its `isPlayer` tag in Task 8, so full prompt behavior is verified there.)

- [ ] **Step 4: Commit**

```bash
git add src/ui/Hud.jsx src/App.jsx
git commit -m "feat: add HUD crosshair and enter prompt"
```

---

### Task 8: `Player.jsx` — eye-height, blur handler, E-to-enter, player tag

**Files:**
- Modify: `src/player/Player.jsx`

This task closes the loop and folds in the two Phase 1 carried-forward fixes. R3F/input behavior is verified by running the dev server.

**Interfaces:**
- Consumes: `enterSite` (Task 1), `sites` (Task 2), `useStore` (Task 4).
- Produces: the finished player — camera at a true ~1.6 m eye height, movement keys cleared on window blur, `E` (when a building is nearby) redirects via `enterSite`, and the RigidBody tagged `userData={{ isPlayer: true }}` so building sensors detect it.

- [ ] **Step 1: Correct the eye-height offset**

In `src/player/Player.jsx`, replace the `EYE_HEIGHT` constant and its comment (currently `const EYE_HEIGHT = 1.6`):

```js
// The dynamic capsule's center rests ~0.9 m above the ground (half-height 0.5 +
// radius 0.4). Offsetting the camera by ~0.7 m puts the eye at a true ~1.6 m.
const EYE_HEIGHT = 0.7
```

The `useFrame` line `camera.position.set(pos.x, pos.y + EYE_HEIGHT, pos.z)` is unchanged — it now yields ~1.6 m.

- [ ] **Step 2: Add imports for the enter wiring**

At the top of `src/player/Player.jsx`, alongside the existing imports, add:

```js
import { enterSite } from '../navigation/enterSite.js'
import { sites } from '../config/sites.js'
import { useStore } from '../state/store.js'
```

- [ ] **Step 3: Handle `E` on keydown and clear keys on blur**

Replace the existing key-tracking `useEffect` (the block that adds/removes `keydown`/`keyup` listeners) with one that also handles `E` and window blur:

```js
  // Track pressed keys by KeyboardEvent.code; handle E-to-enter and blur.
  useEffect(() => {
    const down = (e) => {
      keys.current.add(e.code)
      if (e.code === 'KeyE') {
        const id = useStore.getState().nearbyBuilding
        const site = id ? sites.find((s) => s.id === id) : null
        if (site) enterSite(site.url)
      }
    }
    const up = (e) => keys.current.delete(e.code)
    const blur = () => keys.current.clear() // don't leave keys stuck on alt-tab
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
```

- [ ] **Step 4: Tag the RigidBody so sensors detect the player**

On the `<RigidBody ref={body} ...>` element, add `userData={{ isPlayer: true }}`:

```jsx
      <RigidBody
        ref={body}
        colliders={false}
        mass={1}
        position={[0, 1, 0]}
        enabledRotations={[false, false, false]}
        lockRotations
        userData={{ isPlayer: true }}
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>
```

- [ ] **Step 5: Verify the full loop (dev server)**

Run: `npm run dev`, open http://localhost:5173, click to capture the mouse.
Expected:
- Eye height reads human-scale — you stand roughly at door/label height against the 3 m boxes, not towering over them.
- Walk up to a building → "Press E to enter {name}" appears; walk away → it disappears; moving between two adjacent buildings hands the prompt off without a blank flicker.
- With a prompt showing, press `E` → the tab navigates to that site's real URL (e.g. Blog → https://dustinriley.com/). Use the browser back button to return and test the others.
- Alt-tab away while holding `W`, release, return → you are not still drifting forward.

- [ ] **Step 6: Full suite + build green**

Run: `npm test`
Expected: PASS (movement, cameraYaw, enterSite, sites, placement, store).

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src/player/Player.jsx
git commit -m "feat: wire E-to-enter, fix eye-height and blur stuck-key"
```

---

## Definition of Done (verify all before declaring complete)

- [ ] Editing one entry in `src/config/sites.js` adds/removes a building with no engine-code changes (structurally true: `Village` maps the array).
- [ ] Walking near a building shows its prompt; walking away hides it.
- [ ] Pressing `E` navigates the same tab to the correct site.
- [ ] Buildings are solid (collision); camera sits at a true ~1.6 m eye height.
- [ ] Unit tests pass: `npm test` green (config shape, placement, `enterSite`, store).
- [ ] `npm run build` succeeds.
