# Ticket — Phase 4: Mobile controls + 2D fallback

**Type:** Ticket brief. When you pick this up, re-read the design spec
(`docs/superpowers/specs/2026-07-17-walkable-3d-hub-design.md`) and the current
`src/player/` and `src/ui/`, then invoke **superpowers:writing-plans** to expand
this into a full plan at
`docs/superpowers/plans/YYYY-MM-DD-phase-4-mobile-fallback.md`.

**Depends on:** Phase 2 complete (playable loop). Ideally Phase 3 too, but not
strictly required.

## Goal

Make the world usable on touchscreens, and guarantee the experience is never a
dead end when 3D can't or shouldn't run.

## Scope / deliverables

- **Device detection** — `src/util/device.js`: detect touch-primary devices,
  WebGL availability, and `prefers-reduced-motion`. Choose control scheme at load.
- **Touch controls** — `src/ui/TouchControls.jsx`: an HTML overlay with a left
  virtual joystick (move) and a right drag-pad (look). Feed these into the same
  movement pipeline the desktop path uses:
  - Move → produce the same `{forward,right}` local input consumed by
    `movementVector` from Phase 1's `src/player/movement.js`.
  - Look → apply yaw/pitch to the camera (the drei `PointerLockControls` path is
    desktop-only; gate it behind device detection and drive the camera directly
    on touch).
  - Tap the "Enter" prompt (Phase 2 HUD) → call the Phase 2 `enterSite(url)`.
- **Controls abstraction** — refactor Phase 1's inline keyboard hook and the new
  touch input behind a small shared interface (e.g. `useControls()` returning the
  current `{forward, right}` input and look deltas) so `Player.jsx` does not care
  which device it is on. Keep `movement.js` untouched — it already models the math.
- **2D fallback** — `src/ui/Fallback.jsx`: when WebGL is unavailable OR
  `prefers-reduced-motion` is set OR the device is detected as very low-end, render
  a clean 2D list of the same sites from `src/config/sites.js` with plain links.
  No dead end, and it doubles as graceful degradation.

## Testable units (TDD)

- `src/util/device.js`: given a mocked environment (navigator/matchMedia/WebGL
  context), returns the correct scheme (`'desktop' | 'touch' | 'fallback'`).
- Joystick math: given a touch offset from the joystick center + radius, returns a
  clamped `{forward, right}` in [-1, 1] matching the sign convention in
  `getMovementInput`.
- `Fallback.jsx` renders one link per site in `sites.js` (component test).

Rendering the joystick, look-drag feel, and camera driving are verified by running
on a real touch device or emulator.

## Out of scope

- The redirect transition (Phase 5).
- New art (Phase 3).

## Definition of done

- On a phone: joystick walks, drag-pad looks, tap-to-enter redirects.
- On desktop: unchanged from Phase 1/2 behavior.
- With WebGL disabled / reduced-motion set: the 2D fallback list of sites renders
  and links work.
- `movement.js` is reused, not duplicated. Device/joystick/fallback units tested;
  build succeeds.
