# Design: Phase 2 — Destinations (buildings + redirect)

**Date:** 2026-07-17
**Status:** Approved design, ready for planning
**Parent spec:** [The Village — a walkable 3D hub](2026-07-17-walkable-3d-hub-design.md)
**Ticket:** [phase-2-destinations](../tickets/phase-2-destinations.md)

## Summary

Add the core loop to the Phase 1 first-person world: placeholder buildings placed
from a config array, proximity trigger zones, a "Press E to enter {name}" prompt,
and a same-tab redirect to the destination site. Also reconcile two issues carried
forward from Phase 1's review (eye-height, blur stuck-key) because they matter once
human-scale buildings exist.

## Destinations (final)

The three real, publicly-deployed sites, confirmed with Dustin:

| id        | name      | url                                    |
|-----------|-----------|----------------------------------------|
| blog      | Blog      | https://dustinriley.com/               |
| scorigami | Scorigami | https://scorigami.dustinriley.com/     |
| syncfit   | SyncFit   | https://syncfit-chi.vercel.app/        |

## Components

### `src/config/sites.js` — single source of truth

Exports `sites`, an array of `{ id, name, url, model, position, color }`. In this
phase `model` is `null` (placeholder box geometry) and `position` is **omitted** —
positions are computed (see placement). Editing this one array adds or removes a
building with no engine-code changes.

```js
export const sites = [
  { id: 'blog',      name: 'Blog',      url: 'https://dustinriley.com/',           model: null, color: '#e07a5f' },
  { id: 'scorigami', name: 'Scorigami', url: 'https://scorigami.dustinriley.com/', model: null, color: '#3d9970' },
  { id: 'syncfit',   name: 'SyncFit',   url: 'https://syncfit-chi.vercel.app/',    model: null, color: '#4a6fa5' },
]
```

### `src/world/placement.js` — semicircle placement helper

A pure function `semicirclePositions(count, radius)` returning `count` distinct
`[x, z]` points on an arc in front of spawn, all within `±WORLD_HALF` (imported
from `Scene.jsx`). Kept as its own pure module — not inlined in `Village.jsx` — so
it can be unit-tested in isolation. `Village` calls it to place buildings.

### `src/world/Village.jsx`

Maps over `sites`, calling `semicirclePositions(sites.length, R)` to place one
`<Building>` per entry. No per-site branching. Rendered as a child of `<Physics>`
inside `<Scene>`.

### `src/world/Building.jsx` — one self-contained destination

Given a `site` and a `position`, renders:

- A colored placeholder **box mesh** (`site.color`) sized to human scale
  (roughly 4 m wide, 3 m tall, with an implied ~2 m door — proportioned to the
  corrected 1.6 m eye height).
- A **fixed cuboid collider** matching the box so the player cannot walk through it.
- A floating **name label** above the building (drei `<Text>`) showing `site.name`.
- An **invisible Rapier sensor collider** ringing the entrance. `onIntersectionEnter`
  sets `nearbyBuilding = site.id`; `onIntersectionExit` clears it **only if the
  store still holds this building's id**, so overlapping zones hand off without a
  flicker to `null`.

### `src/state/store.js` — shared UI state (zustand)

A tiny store holding `nearbyBuilding` (a site id or `null`) and `setNearbyBuilding`.
Read by the HUD and the sensor callbacks.

### `src/ui/Hud.jsx` — HTML overlay

Rendered **outside** `<Canvas>` as a sibling in `App.jsx` (HTML cannot live inside
the R3F canvas). Always renders a center **crosshair**; when `nearbyBuilding` is
set, also renders **"Press E to enter {name}"**, resolving the name from `sites`.

### `src/navigation/enterSite.js` — the single navigation chokepoint

Exports `enterSite(url)`. In this phase it sets `window.location.href = url`. Every
redirect flows through here so the Phase 5 transition drops into exactly one place.
Written to accept an injectable navigation target so it is unit-testable without a
real page navigation.

## Data & interaction flow

1. `Village` places buildings from `sites` + `semicirclePositions`.
2. Player walks into a building's sensor zone → `onIntersectionEnter` →
   `setNearbyBuilding(site.id)`.
3. `Hud` reads `nearbyBuilding` → shows "Press E to enter {name}".
4. Player presses `E` → `Player.jsx` key handler sees `nearbyBuilding` set, resolves
   the site, calls `enterSite(site.url)` → same-tab navigation.
5. Player walks out → `onIntersectionExit` (guarded) → `setNearbyBuilding(null)` →
   prompt hides.

## Carried-forward fixes (Phase 1 review)

- **Eye-height reconciliation.** The dynamic capsule's center rests at ~0.9 m, so the
  old 1.6 m offset put the camera at ~2.5 m. Correct the offset so the camera sits at
  a true ~1.6 m above ground (offset = eye-height − resting-center ≈ 0.7 m), and size
  buildings/doors to that real human scale so proportions read correctly.
- **Blur stuck-key.** Add a `window` `blur` listener in `Player.jsx` that calls
  `keys.current.clear()`, so alt-tabbing while holding a movement key doesn't leave it
  stuck pressed.

## Testing (TDD)

Unit-tested (vitest):

- **Config shape** (`sites.js`): every entry has a non-empty `id` and `name` and a
  valid absolute `https://` `url`; ids are unique.
- **Placement** (`semicirclePositions`): given N and a radius, returns N distinct
  positions on an arc, all inside `±WORLD_HALF`.
- **`enterSite`**: calls the injected navigation target with the exact url.

Verified by running the dev server (not unit-tested): R3F rendering, sensor
triggering, and the `E`-to-redirect wiring — walk to a building, see the prompt,
press `E`, land on the real site.

## Out of scope

- Real 3D models / art — Phase 3. Placeholder colored boxes only.
- Mobile controls and 2D fallback — Phase 4.
- The redirect transition effect — Phase 5 (but route through `enterSite` so it drops
  in cleanly).

## Definition of done

- Editing one entry in `src/config/sites.js` adds/removes a building with no
  engine-code changes.
- Walking near a building shows its prompt; walking away hides it.
- Pressing `E` navigates the same tab to the correct site.
- Buildings are solid (collision). Camera sits at a true ~1.6 m eye height.
- Unit tests for config shape + placement + `enterSite` pass. Build succeeds.
