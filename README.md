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
- [x] Phase 2: destinations (buildings + redirect)
- [ ] Phase 3: art pass (CC0 assets, dressing)
- [ ] Phase 4: mobile controls + 2D fallback
- [ ] Phase 5: redirect transition
