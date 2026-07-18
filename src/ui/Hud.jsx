// src/ui/Hud.jsx
import { useStore } from '../state/store.js'
import { sites } from '../config/sites.js'

const overlay = {
  position: 'fixed', inset: 0, pointerEvents: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'system-ui, sans-serif',
}

export default function Hud() {
  const nearbyBuilding = useStore((s) => s.nearbyBuilding)
  const site = nearbyBuilding ? sites.find((s) => s.id === nearbyBuilding) : null

  return (
    <div style={overlay}>
      {/* Crosshair */}
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 2px rgba(0,0,0,0.6)' }} />
      {/* Enter prompt */}
      {site && (
        <div style={{
          position: 'absolute', bottom: '18%', padding: '10px 18px',
          background: 'rgba(0,0,0,0.65)', color: '#fff', borderRadius: 8,
          fontSize: 18, letterSpacing: 0.2,
        }}>
          Press <strong>E</strong> to enter {site.name}
        </div>
      )}
    </div>
  )
}
