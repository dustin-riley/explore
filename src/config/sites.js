// Single source of truth for destinations. Add or remove a building by editing
// this array — no engine code changes. `model` is null this phase (placeholder
// boxes); positions are computed by src/world/placement.js, not stored here.
export const sites = [
  { id: 'blog',      name: 'Blog',      url: 'https://dustinriley.com/',           model: null, color: '#e07a5f' },
  { id: 'scorigami', name: 'Scorigami', url: 'https://scorigami.dustinriley.com/', model: null, color: '#3d9970' },
  { id: 'syncfit',   name: 'SyncFit',   url: 'https://syncfit-chi.vercel.app/',    model: null, color: '#4a6fa5' },
]

export function siteById(id) {
  return sites.find((s) => s.id === id) ?? null
}
