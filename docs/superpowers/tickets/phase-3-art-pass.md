# Ticket — Phase 3: Art pass (CC0 assets + dressing)

**Type:** Ticket brief. When you pick this up, re-read the design spec
(`docs/superpowers/specs/2026-07-17-walkable-3d-hub-design.md`) and the current
state of `src/world/`, then invoke **superpowers:writing-plans** to expand this
into a full plan at `docs/superpowers/plans/YYYY-MM-DD-phase-3-art-pass.md`.

**Depends on:** Phase 2 complete (config-driven placeholder buildings, prompt,
redirect all working).

## Goal

Replace programmer-art placeholders with real low-poly CC0 assets and dress the
world so it reads as a charming village rather than colored boxes.

## Scope / deliverables

- **Source CC0 assets** — pick low-poly kits from Kenney (kenney.nl) and/or
  Quaternius (both CC0, no attribution required). Needed: a few building variants,
  trees, rocks, fences, and optionally a fountain/signpost for spawn. Convert/keep
  as `.glb` (GLTF binary) in `public/models/`. Record the source + license note in
  the README.
- **`src/world/Building.jsx`** — load `site.model` (a `.glb` path now populated in
  `src/config/sites.js`) via drei's `useGLTF`, replacing the placeholder box.
  Preload models. Keep the collider and trigger zone from Phase 2 (size them to
  the real model). Keep the floating name sign.
- **`src/world/Village.jsx` / `Scene.jsx`** — add environment dressing: scatter
  trees/rocks, a fence or tree-line near the boundary walls (so the invisible
  walls read as intentional), paths from spawn to each building, and a spawn
  marker (fountain/signpost). Tune the `<Sky>` sun position, light angle/shadows,
  and fog to look good together.
- **Performance** — instance repeated props (trees/rocks) where it matters; keep
  the model/texture download reasonable. Confirm it still runs smoothly.

## Testable units (TDD)

Mostly visual/asset work with little pure logic. If a scatter/placement helper is
added (e.g. deterministic prop scatter avoiding building footprints), unit-test it:
given seed + count + exclusion zones, it returns positions inside the play area and
outside every exclusion. Everything else is verified by running and eyeballing.

## Out of scope

- Mobile controls / fallback (Phase 4).
- Redirect transition (Phase 5).
- Per-site custom "hero" buildings — a shared kit is fine; bespoke models are a
  later nice-to-have.

## Definition of done

- Each destination is a real low-poly building with a readable name sign.
- The world has trees/rocks/fences/paths and a clear spawn point; boundaries read
  as intentional scenery.
- Assets are CC0 with the license/source recorded in the README.
- Runs smoothly; build succeeds; any added placement helper is unit-tested.
