import { create } from 'zustand'

// Tiny shared UI state: which building the player is currently near (or null).
export const useStore = create((set) => ({
  nearbyBuilding: null,
  setNearbyBuilding: (id) => set({ nearbyBuilding: id }),
}))
