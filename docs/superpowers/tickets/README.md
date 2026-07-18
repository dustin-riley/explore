# Tickets — walkable 3D hub

Each phase is a self-contained ticket a fresh agent can pick up cold. Work them
**in order** — each depends on the one before it.

## How to pick up a ticket

1. Read the design spec: `../specs/2026-07-17-walkable-3d-hub-design.md`.
2. Read the ticket brief for your phase (below).
3. Check the repo's current state (git log, `src/`, the README's Status list).
4. **Phase 1** already has a full step-by-step plan at
   `../plans/2026-07-17-phase-1-first-person-world.md` — execute it directly with
   superpowers:subagent-driven-development or superpowers:executing-plans.
5. **Phases 2–5** are briefs. Invoke **superpowers:writing-plans** to expand the
   brief into a full TDD plan under `../plans/`, then execute that plan.

## Board

| Phase | Ticket | Depends on | Status |
|-------|--------|-----------|--------|
| 1 | Full plan: [first-person world](../plans/2026-07-17-phase-1-first-person-world.md) | — | Not started |
| 2 | [Destinations (buildings + redirect)](phase-2-destinations.md) | Phase 1 | Not started |
| 3 | [Art pass (CC0 assets + dressing)](phase-3-art-pass.md) | Phase 2 | Not started |
| 4 | [Mobile controls + 2D fallback](phase-4-mobile-fallback.md) | Phase 2 (ideally 3) | Not started |
| 5 | [Redirect transition effect](phase-5-transition.md) | Phase 2 | Not started |

## Shared invariants (all phases honor these)

- `src/config/sites.js` is the single source of truth for destinations
  (introduced in Phase 2).
- All redirects flow through `src/navigation/enterSite.js` — the one chokepoint
  where Phase 5's transition is inserted.
- Movement math lives in `src/player/movement.js` and is reused, never duplicated.
- React 19 + R3F v9; static Vite build deployed to Vercel.
