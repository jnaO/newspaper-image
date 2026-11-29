import { describe, expect, it } from 'vitest'

import { scrollFade } from './scrollFade'

describe('scrollFade', () => {
  it('is 0 while the figure top is at or below 90% of the viewport', () => {
    expect(scrollFade(900, 1000)).toBe(0)
    expect(scrollFade(1500, 1000)).toBe(0)
  })

  it('is 1 once the figure top is at or above 10% of the viewport', () => {
    expect(scrollFade(100, 1000)).toBe(1)
    expect(scrollFade(-300, 1000)).toBe(1)
  })

  it('is linear between', () => {
    expect(scrollFade(500, 1000)).toBe(0.5)
    expect(scrollFade(700, 1000)).toBeCloseTo(0.25)
  })
})
