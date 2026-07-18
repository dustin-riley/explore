import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from './store.js'

describe('proximity store', () => {
  beforeEach(() => useStore.setState({ occupants: [], nearbyBuilding: null }))

  it('starts empty with no nearby building', () => {
    expect(useStore.getState().occupants).toEqual([])
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })

  it('entering a building makes it the nearby building', () => {
    useStore.getState().enterBuilding('blog')
    expect(useStore.getState().nearbyBuilding).toBe('blog')
  })

  it('exiting the only occupied building clears the prompt', () => {
    useStore.getState().enterBuilding('blog')
    useStore.getState().exitBuilding('blog')
    expect(useStore.getState().nearbyBuilding).toBe(null)
  })

  it('re-entering an already-occupied building does not duplicate it', () => {
    useStore.getState().enterBuilding('blog')
    useStore.getState().enterBuilding('blog')
    expect(useStore.getState().occupants).toEqual(['blog'])
  })

  it('overlapping zones hand off without vanishing: enter B, enter A, exit B -> A stays', () => {
    useStore.getState().enterBuilding('scorigami') // B
    useStore.getState().enterBuilding('blog')      // A, entered while still in B
    useStore.getState().exitBuilding('scorigami')  // leave B, still inside A
    expect(useStore.getState().nearbyBuilding).toBe('blog')
  })

  it('exiting a non-owning zone does not change the current prompt', () => {
    useStore.getState().enterBuilding('scorigami')
    useStore.getState().enterBuilding('blog')      // nearby = blog
    useStore.getState().exitBuilding('scorigami')  // exit the older zone
    expect(useStore.getState().nearbyBuilding).toBe('blog')
  })
})
