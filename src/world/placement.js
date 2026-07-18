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
