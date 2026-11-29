import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import { PRESETS } from '../presets'
import { contrast, pageColours } from './pageColours'

const colours = (ink: string, paper: string) =>
  pageColours({ ...DEFAULT_SETTINGS, ink, paper })

describe('contrast', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21)
    expect(contrast('#777777', '#777777')).toBe(1)
  })
})

describe('pageColours', () => {
  it('uses the default ink and paper as they are', () => {
    const c = pageColours(DEFAULT_SETTINGS)
    expect(c['--paper']).toBe(DEFAULT_SETTINGS.paper)
    expect(c['--ink']).toBe(DEFAULT_SETTINGS.ink)
  })

  it.each(Object.entries(PRESETS))(
    'keeps ink and dim readable on %s',
    (_, preset) => {
      const c = pageColours({
        ...DEFAULT_SETTINGS,
        ...preset
      })
      expect(c['--paper']).toBe(preset.paper)
      expect(
        contrast(c['--ink'], c['--paper'])
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(c['--ink-dim'], c['--paper'])
      ).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('falls back to the default paper as ink on black paper', () => {
    const c = colours('#000000', '#000000')
    expect(c['--paper']).toBe('#000000')
    expect(c['--ink']).toBe(DEFAULT_SETTINGS.paper)
  })

  it('picks the default that contrasts more on mid-grey paper', () => {
    expect(colours('#808080', '#777777')['--ink']).toBe(
      DEFAULT_SETTINGS.ink
    )
    expect(colours('#808080', '#555555')['--ink']).toBe(
      DEFAULT_SETTINGS.paper
    )
  })

  it('keeps an ink at 4.5:1 even when it is not a default', () => {
    expect(colours('#ffffff', '#1c2756')['--ink']).toBe(
      '#ffffff'
    )
  })

  it('dims the ink towards the paper while it stays readable', () => {
    const c = colours('#000000', '#ffffff')
    expect(c['--ink-dim']).not.toBe('#000000')
    expect(
      contrast(c['--ink-dim'], '#ffffff')
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(c['--ink-dim'], '#ffffff')
    ).toBeLessThan(21)
  })

  it('uses the ink itself as dim when a mix would be unreadable', () => {
    const c = colours('#1c2756', '#a7b4e4')
    expect(c['--ink-dim']).toBe('#1c2756')
  })

  it('draws the rule as a light mix of the ink', () => {
    const c = colours('#000000', '#ffffff')
    const rule = contrast(c['--rule'], '#ffffff')
    expect(rule).toBeGreaterThan(1)
    expect(rule).toBeLessThan(2)
  })
})

const CODE = [
  '--code-tag',
  '--code-attr',
  '--code-string'
] as const

describe('pageColours code tokens', () => {
  it.each(Object.entries(PRESETS))(
    'keeps ink and every token readable on the code tint for %s',
    (_, preset) => {
      const c = pageColours({
        ...DEFAULT_SETTINGS,
        ...preset
      })
      for (const token of ['--ink', ...CODE] as const)
        expect(
          contrast(c[token], c['--code-bg'])
        ).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('tints the code background faintly towards the ink', () => {
    const c = pageColours(DEFAULT_SETTINGS)
    expect(c['--code-bg']).not.toBe(c['--paper'])
    expect(
      contrast(c['--code-bg'], c['--paper'])
    ).toBeLessThan(1.2)
  })

  it('leaves the code background as the paper when a tint would be unreadable', () => {
    const c = colours('#767676', '#ffffff')
    expect(
      contrast('#767676', '#ffffff')
    ).toBeGreaterThanOrEqual(4.5)
    expect(c['--code-bg']).toBe('#ffffff')
  })

  it('gives the three tokens distinct colours on the default paper', () => {
    const c = pageColours(DEFAULT_SETTINGS)
    expect(new Set(CODE.map((t) => c[t])).size).toBe(3)
    for (const t of CODE) expect(c[t]).not.toBe(c['--ink'])
  })

  it('shifts the tokens when the paper and ink change', () => {
    const a = pageColours(DEFAULT_SETTINGS)
    const b = colours('#1c2756', '#a7b4e4')
    for (const t of CODE) expect(b[t]).not.toBe(a[t])
  })

  it('falls back to the ink for a token that cannot be made readable', () => {
    const c = colours('#808080', '#777777')
    for (const t of CODE) expect(c[t]).toBe(c['--ink'])
  })
})
