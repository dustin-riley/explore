import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from './store.js'

describe('proximity store', () => {
  beforeEach(() => useStore.setState({ nearbyBuilding: null }))

  it('starts with no nearby building', () => {
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })
  it('setNearbyBuilding sets and clears the id', () => {
    useStore.getState().setNearbyBuilding('blog')
    expect(useStore.getState().nearbyBuilding).toBe('blog')
    useStore.getState().setNearbyBuilding(null)
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })
})
