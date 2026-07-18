# Design: "The Village" — a walkable 3D hub

**Date:** 2026-07-17
**Status:** Approved design, ready for planning

## Summary

A playful, first-person 3D world where visitors walk around a small low-poly
village. Walking up to a building and confirming redirects the browser (same tab)
to one of Dustin's other deployed sites (blog, Scorigami, workout tracker, etc.).

This is a fun side-project that lives at its own URL — Dustin's normal sites stand
alone; this is a novelty "launcher" with enough polish to be genuinely cool. It is
**not** the main homepage and does not replace any existing site.

## Goals

- A first-person, walkable 3D world that reads as a charming low-poly village.
- Walking to a building and confirming navigates the **same tab** to that site.
- Works cross-platform: WASD + mouse-look on desktop, touch controls on mobile.
- Easy to add/remove destinations by editing one config array.
- Never a dead end: a 2D fallback lists the same sites when 3D can't run.

## Non-Goals

- Not the primary homepage; does not replace dustinriley.com.
- No backend, accounts, persistence, or multiplayer.
- No SEO/marketing optimization beyond the basic fallback.
- No in-world content from the destination sites (it's a launcher, not an embed).

## Destinations

3–5 polished, publicly-deployed sites (exact list finalized in Phase 2). Known
candidates: `dustinriley.com` (blog), `scorigami`, `workout-tracker`. All link to
real public URLs.

## Tech Stack

- **React Three Fiber (R3F)** — Three.js in React; fits Dustin's existing React 19
  stack.
- **Vite** — dev server + static build; deploys anywhere (Vercel, like the other
  projects).
- **@react-three/drei** — helpers: GLTF loaders, `<Sky>`, `<Environment>`,
  camera/control helpers.
- **@react-three/rapier** — physics/collision so the player can't walk through
  buildings or leave the world.
- **zustand** — tiny shared UI state (which building is in range, is a prompt
  showing).

Client-side single-page app. No backend.

## Architecture

`src/config/sites.js` is the **single source of truth** for destinations. Each
entry is `{ id, name, url, model, position, color }`. `Village.jsx` maps over the
array to place buildings and wire triggers, so adding/removing a destination means
editing one array entry — never engine code. Each `Building` is self-contained:
its model, its trigger zone, its sign, and its URL.

All navigation flows through a single `enterSite(url)` function. Initially it just
sets `window.location.href`. The Phase 5 transition effect slots in *here* — play
the effect, then navigate on completion — so adding it later touches only this one
function.

### Project structure

```
explore/
├─ public/models/        # CC0 GLTF assets (Kenney/Quaternius village + nature kit)
├─ src/
│  ├─ main.jsx           # mount
│  ├─ App.jsx            # <Canvas> + UI overlay
│  ├─ world/
│  │  ├─ Scene.jsx       # lights, sky, ground, physics world
│  │  ├─ Village.jsx     # places buildings + props from config array
│  │  └─ Building.jsx    # one destination: model + trigger zone + sign
│  ├─ player/
│  │  ├─ Player.jsx      # physics body + camera
│  │  └─ controls/       # useDesktopControls, useTouchControls
│  ├─ ui/
│  │  ├─ Hud.jsx         # prompt ("Press E / tap to enter"), crosshair
│  │  ├─ TouchControls.jsx  # joystick + look pad (mobile)
│  │  └─ Fallback.jsx    # no-WebGL / reduced-motion 2D menu
│  ├─ config/sites.js    # source of truth: [{id,name,url,model,position,color}]
│  └─ transitions/       # (Phase 5) redirect transition effect
```

## The World & Scene

A small grassy plaza. A central spawn point (fountain or signpost: "Dustin's
stuff — walk around"), with soft paths to each of the 3–5 buildings arranged in a
loose semicircle so all are visible from spawn. Low-poly trees, rocks, and fences
dress the edges; invisible boundary walls keep the player inside the play area.
Bright daytime sky via drei's `<Sky>`, one directional "sun" + ambient light,
light fog for depth. Each building has a floating sign/banner with the site's name
so the destination is clear before arrival.

## Player & Controls

A capsule physics body (Rapier) with the camera at eye height. The player collides
with buildings and boundaries; gravity keeps them grounded.

- **Desktop:** WASD/arrows to move; mouse-look via pointer lock (drei's
  `PointerLockControls`); click canvas to capture the mouse; `E` to enter a
  building when prompted; `Esc` releases the mouse.
- **Mobile:** on-screen left joystick (move) + right drag-pad (look) as an HTML
  overlay above the canvas; tap the "Enter" prompt to redirect. Device type is
  detected at load to select the control scheme.

## Interaction & Redirect Flow

Each building has an invisible trigger zone around its entrance. Entering the zone
sets `nearbyBuilding = <id>` in zustand; the HUD shows "Press E / tap to enter
{name}". Confirming calls `enterSite(url)`, which navigates the same tab. (The
Phase 5 transition plays inside `enterSite` before navigation.)

## Fallbacks & Accessibility

If WebGL is unavailable, `prefers-reduced-motion` is set, or the device is detected
as very low-end, render `Fallback.jsx`: a clean 2D list of the same sites (from the
same `config/sites.js`) with plain links. This is both the graceful-degradation
path and a guarantee the experience is never a dead end.

## Phasing

- **Phase 1 (MVP):** A simple first-person world — flat ground, sky, WASD +
  mouse-look, collision boundaries so the player can't leave. No buildings, no
  destinations. Proves the engine, controls, and deploy pipeline. Rapier physics
  is included from the start so the player body isn't rewritten when buildings
  arrive.
- **Phase 2:** Destinations — `config/sites.js`, placeholder buildings placed from
  config, proximity trigger zones, the "Press E to enter" prompt, and same-tab
  redirect via `enterSite()`. The core loop.
- **Phase 3:** Art pass — real CC0 assets (Kenney/Quaternius), signs, and
  environment dressing (trees, rocks, fences, sky/fog polish).
- **Phase 4:** Mobile — touch joystick + look-pad, device detection, and the 2D
  fallback menu (also covers no-WebGL / reduced-motion).
- **Phase 5:** The redirect transition effect (plays inside `enterSite`).

## Open Questions

- Final list of 3–5 destination sites and their public URLs (resolve in Phase 2).
- Exact CC0 asset kits to use (resolve in Phase 3).
- Hosting target — assumed Vercel unless Dustin prefers otherwise.
