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
