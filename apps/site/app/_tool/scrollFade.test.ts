import { describe, expect, it } from 'vitest'

import { scrollFade, scrollFadeWithin } from './scrollFade'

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

describe('scrollFade with the lowest reachable top', () => {
  it('keeps the 10% end when the page can scroll the figure that far', () => {
    expect(scrollFade(500, 1000, -200)).toBe(0.5)
    expect(scrollFade(100, 1000, -200)).toBe(1)
    expect(scrollFade(100, 1000, 100)).toBe(1)
  })

  it('ends at the lowest top when the page runs out of scroll first', () => {
    expect(scrollFade(500, 1000, 500)).toBe(1)
    expect(scrollFade(700, 1000, 500)).toBe(0.5)
    expect(scrollFade(900, 1000, 500)).toBe(0)
  })

  it('is 1 at the bottom when the figure can never pass 90%, or stops exactly at it', () => {
    expect(scrollFade(950, 1000, 950)).toBe(1)
    expect(scrollFade(900, 1000, 900)).toBe(1)
  })
})

describe('scrollFadeWithin', () => {
  it('matches scrollFade for the window', () => {
    const view = {
      top: 0,
      height: 1000,
      scrollHeight: 5000,
      scrollTop: 1000
    }
    expect(scrollFadeWithin(500, view)).toBe(
      scrollFade(500, 1000, 500 - 3000)
    )
  })

  it('measures the figure from the scroller top', () => {
    const view = {
      top: 200,
      height: 1000,
      scrollHeight: 5000,
      scrollTop: 0
    }
    expect(scrollFadeWithin(1100, view)).toBe(0)
    expect(scrollFadeWithin(700, view)).toBe(0.5)
    expect(scrollFadeWithin(300, view)).toBe(1)
  })

  it('ends at the scroller bottom when it runs out of scroll', () => {
    const view = {
      top: 200,
      height: 1000,
      scrollHeight: 1400,
      scrollTop: 0
    }
    expect(scrollFadeWithin(1100, view)).toBe(0)
    expect(
      scrollFadeWithin(700, { ...view, scrollTop: 400 })
    ).toBe(1)
  })
})
