import { create } from 'zustand'

// Shared UI state: which buildings' proximity zones the player currently
// occupies, and which one owns the prompt. `nearbyBuilding` is derived — the
// most-recently-entered zone still occupied — so overlapping zones (4+ sites)
// hand off cleanly instead of the prompt vanishing between them.
export const useStore = create((set) => ({
  occupants: [],
  nearbyBuilding: null,
  enterBuilding: (id) =>
    set((s) => {
      if (s.occupants.includes(id)) return s
      const occupants = [...s.occupants, id]
      return { occupants, nearbyBuilding: occupants[occupants.length - 1] }
    }),
  exitBuilding: (id) =>
    set((s) => {
      const occupants = s.occupants.filter((x) => x !== id)
      return {
        occupants,
        nearbyBuilding: occupants.length ? occupants[occupants.length - 1] : null,
      }
    }),
}))
