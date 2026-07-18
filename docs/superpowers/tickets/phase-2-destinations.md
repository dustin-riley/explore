# Ticket — Phase 2: Destinations (buildings + redirect)

**Type:** Ticket brief. When you pick this up, first re-read the design spec
(`docs/superpowers/specs/2026-07-17-walkable-3d-hub-design.md`) and Phase 1's
"Handoff" section, then invoke the **superpowers:writing-plans** skill to expand
this brief into a full step-by-step TDD plan at
`docs/superpowers/plans/YYYY-MM-DD-phase-2-destinations.md` before implementing.

**Depends on:** Phase 1 complete (running R3F app with `<Scene>`, `<Player>`,
`<Physics>`, boundary walls, `movement.js`).

## Carried forward from Phase 1 (address as part of this phase)

These were flagged by Phase 1's final review as non-blocking there but relevant
once real-scale buildings exist:

- **Eye-height reconciliation.** `Player.jsx` sets the camera 1.6 m above the
  capsule *body center*, but the resting dynamic capsule center sits ~0.9 m up,
  so the actual camera height above ground is ~2.5 m, not 1.6 m. Invisible in the
  empty world; noticeable against buildings/doors sized to human scale. Reconcile
  (offset the camera by eye-height-minus-center, or size buildings to the true
  camera height) before/while placing buildings so proportions read correctly.
- **Blur stuck-key (polish).** Held movement keys aren't cleared on window blur —
  alt-tabbing while holding W leaves it "pressed" (its `keyup` never fires). Add a
  `window` `blur` handler that calls `keys.current.clear()` in `Player.jsx`.

## Goal

Add the core loop: placeholder buildings placed from a config array, proximity
trigger zones, a "Press E to enter {name}" prompt, and a same-tab redirect to the
destination site.

## Scope / deliverables

- **`src/config/sites.js`** — the single source of truth. Export an array of
  `{ id, name, url, model, position, color }`. `model` may be null in this phase
  (placeholder box geometry). Seed with 3–5 real, publicly-deployed URLs
  (confirm the final list with Dustin: blog `dustinriley.com`, `scorigami`,
  `workout-tracker`, + up to two more).
- **`src/world/Village.jsx`** — maps over `sites` and renders one `<Building>`
  per entry, arranged in a loose semicircle around spawn (compute positions from
  the config or store them in the config).
- **`src/world/Building.jsx`** — one destination: a placeholder box mesh (colored
  per `site.color`), a fixed physics collider (cannot walk through it), a floating
  name label (drei `<Text>` or `<Html>`), and an invisible proximity trigger zone
  (Rapier sensor collider) around its entrance.
- **`src/state/store.js`** — a `zustand` store holding `nearbyBuilding` (site id
  or null) and setter. Trigger enter/exit updates it.
- **`src/ui/Hud.jsx`** — an HTML overlay (outside `<Canvas>`) that reads
  `nearbyBuilding` and shows "Press E to enter {name}" plus a center crosshair.
- **`src/navigation/enterSite.js`** — export `enterSite(url)`. In this phase it is
  just `window.location.href = url`. **This is the single navigation chokepoint**
  where Phase 5's transition will later be inserted — keep all redirects flowing
  through it.
- Wire input: pressing `E` while `nearbyBuilding` is set calls
  `enterSite(site.url)`.

## Testable units (TDD)

- `src/config/sites.js` shape validation: every entry has non-empty `id`, `name`,
  and a valid absolute `https://` `url`; ids are unique.
- Semicircle placement helper (if positions are computed): given N and a radius,
  returns N distinct positions on an arc, all inside `±WORLD_HALF`.
- `enterSite` calls the navigation with the exact url (inject/mocked `window`).

The R3F rendering, sensor triggering, and the `E`-to-redirect wiring are verified
by running the dev server: walk to a building, see the prompt, press `E`, land on
the real site.

## Out of scope

- Real 3D models / art (Phase 3). Use colored boxes.
- Mobile controls and fallback (Phase 4).
- The redirect transition effect (Phase 5) — but route through `enterSite` so it
  drops in cleanly.

## Definition of done

- Editing one entry in `src/config/sites.js` adds/removes a building with no
  engine-code changes.
- Walking near a building shows its prompt; walking away hides it.
- Pressing `E` navigates the same tab to the correct site.
- Buildings are solid (collision). Unit tests for config shape + placement +
  `enterSite` pass. Build succeeds.
