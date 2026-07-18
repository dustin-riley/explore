# Ticket — Phase 5: Redirect transition effect

**Type:** Ticket brief. When you pick this up, re-read the design spec
(`docs/superpowers/specs/2026-07-17-walkable-3d-hub-design.md`) and
`src/navigation/enterSite.js`, then invoke **superpowers:writing-plans** to expand
this into a full plan at
`docs/superpowers/plans/YYYY-MM-DD-phase-5-transition.md`.

**Depends on:** Phase 2 complete (the `enterSite(url)` chokepoint exists and all
redirects flow through it).

## Goal

Play a short, polished transition when the player enters a site, then navigate —
so the redirect feels like "stepping through a door" rather than an abrupt jump.

## Scope / deliverables

- **`src/transitions/`** — a transition module. `enterSite(url)` becomes async:
  it starts the effect, awaits its completion (or a max timeout as a safety net),
  then performs `window.location.href = url`. Keep the actual navigation as the
  final step so nothing else in the app needs to change.
- **The effect** — pick one and confirm the feel with Dustin. Candidates:
  - **Fade to white/black** — an HTML overlay animates opacity to 1, then navigate.
    Simplest, robust, reduced-motion-friendly.
  - **Camera push through the door** — animate the camera forward into the building
    entrance over ~1s, combined with a fade. More "magical," more tuning.
  - **Iris / vignette close** — a circular mask closes over the view.
- **Respect `prefers-reduced-motion`** — when set, skip the animation and navigate
  immediately (reuse Phase 4's detection).
- **Cancellation** — if the effect can be interrupted (e.g. player releases before
  it commits, depending on the Phase 2 enter interaction), make sure a canceled
  transition leaves the world in a clean state.

## Testable units (TDD)

- `enterSite(url, { animate })`: with `animate=false` (reduced motion) it
  navigates immediately; with `animate=true` it invokes the transition runner then
  navigates exactly once with the correct url (mock the runner + navigation).
- A timeout safety net: if the effect never resolves, navigation still fires after
  the max duration (fake timers).

The visual effect itself is verified by running: enter a site and watch the
transition, then confirm it lands on the destination.

## Out of scope

- New destinations, art, or controls (Phases 2–4).

## Definition of done

- Entering a site plays the chosen transition, then navigates to the correct URL.
- `prefers-reduced-motion` users skip straight to navigation.
- A stuck effect still navigates after the timeout.
- All navigation still flows through `enterSite`; unit tests for the async
  navigation + timeout pass; build succeeds.
