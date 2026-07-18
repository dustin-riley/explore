// src/navigation/enterSite.test.js
import { describe, it, expect, vi } from 'vitest'
import { enterSite } from './enterSite.js'

describe('enterSite', () => {
  it('calls the injected navigate with the exact url', () => {
    const navigate = vi.fn()
    enterSite('https://example.com/', navigate)
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith('https://example.com/')
  })
})
