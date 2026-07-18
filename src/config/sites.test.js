import { describe, it, expect } from 'vitest'
import { sites } from './sites.js'

describe('sites config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(sites)).toBe(true)
    expect(sites.length).toBeGreaterThan(0)
  })
  it('every entry has a non-empty id and name', () => {
    for (const s of sites) {
      expect(typeof s.id).toBe('string')
      expect(s.id.length).toBeGreaterThan(0)
      expect(typeof s.name).toBe('string')
      expect(s.name.length).toBeGreaterThan(0)
    }
  })
  it('every url is an absolute https URL', () => {
    for (const s of sites) {
      expect(s.url).toMatch(/^https:\/\/.+/)
      expect(() => new URL(s.url)).not.toThrow()
    }
  })
  it('ids are unique', () => {
    const ids = sites.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
