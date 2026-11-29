import { readFileSync } from 'node:fs'

import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import { PRESETS } from '../presets'
import {
  contrast,
  darkColours,
  darkSource,
  pageColours,
  themeVariables
} from './pageColours'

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

  it('draws the range track 18% of the way from the paper to the ink', () => {
    expect(colours('#000000', '#ffffff')['--track']).toBe(
      '#d1d1d1'
    )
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

// The spread between the highest and lowest channel, 0 to 255.
const spread = (hex: string) => {
  const c = [1, 3, 5].map((i) =>
    parseInt(hex.slice(i, i + 2), 16)
  )
  return Math.max(...c) - Math.min(...c)
}

const SCHEMES = [
  ['the defaults', DEFAULT_SETTINGS],
  ...Object.entries(PRESETS)
] as const

const dark = (settings: Partial<typeof DEFAULT_SETTINGS>) =>
  pageColours(
    darkSource({ ...DEFAULT_SETTINGS, ...settings })
  )

describe('darkSource', () => {
  it.each([
    [DEFAULT_SETTINGS.ink, DEFAULT_SETTINGS.paper],
    ['#1c2756', '#a7b4e4'],
    ['#ffffff', '#1c2756']
  ])(
    'takes the paper from the darker of %s and %s',
    (ink, paper) => {
      const [darker, lighter] =
        contrast(ink, '#000000') <
        contrast(paper, '#000000')
          ? [ink, paper]
          : [paper, ink]
      const s = darkSource({ ink, paper })
      expect(contrast(s.paper, darker)).toBeLessThan(1.2)
      expect(contrast(s.ink, lighter)).toBeLessThan(1.6)
    }
  )

  it('puts the default text at 9 to 11:1 on the paper', () => {
    const s = darkSource(DEFAULT_SETTINGS)
    expect(contrast(s.ink, s.paper)).toBeGreaterThanOrEqual(
      9
    )
    expect(contrast(s.ink, s.paper)).toBeLessThanOrEqual(11)
  })

  it('lifts the paper towards the text while the text stays readable', () => {
    const s = darkSource(DEFAULT_SETTINGS)
    expect(s.paper).not.toBe(DEFAULT_SETTINGS.ink)
    expect(contrast(s.paper, '#000000')).toBeGreaterThan(
      contrast(DEFAULT_SETTINGS.ink, '#000000')
    )
    expect(contrast(s.ink, s.paper)).toBeGreaterThanOrEqual(
      4.5
    )
  })

  it('calms Light dots like the defaults', () => {
    const c = dark(PRESETS['Current site effect'])
    expect(c['--paper']).not.toBe('#000000')
    expect(contrast(c['--paper'], '#000000')).toBeLessThan(
      1.2
    )
    expect(
      contrast(c['--ink'], c['--paper'])
    ).toBeGreaterThanOrEqual(9)
    expect(
      contrast(c['--ink'], c['--paper'])
    ).toBeLessThanOrEqual(11)
  })

  it('makes the lighter side the text, at 4.5:1 or better', () => {
    const s = darkSource(DEFAULT_SETTINGS)
    expect(contrast(s.ink, s.paper)).toBeGreaterThanOrEqual(
      4.5
    )
    expect(
      contrast(s.ink, DEFAULT_SETTINGS.paper)
    ).toBeLessThan(contrast(s.ink, DEFAULT_SETTINGS.ink))
  })
})

describe('darkSource softening', () => {
  it('softens and desaturates the text while it stays readable', () => {
    const s = darkSource({
      ink: '#1c2756',
      paper: '#a7b4e4'
    })
    expect(s.ink).not.toBe('#a7b4e4')
    expect(contrast(s.ink, s.paper)).toBeGreaterThanOrEqual(
      4.5
    )
    expect(contrast(s.ink, s.paper)).toBeLessThan(
      contrast('#a7b4e4', '#1c2756')
    )
    expect(spread(s.ink)).toBeLessThan(spread('#a7b4e4'))
  })

  it('moves a grey text towards the paper', () => {
    const s = darkSource({
      ink: '#ffffff',
      paper: '#000000'
    })
    expect(spread(s.ink)).toBe(0)
    expect(contrast(s.ink, s.paper)).toBeLessThan(21)
    expect(contrast(s.ink, s.paper)).toBeGreaterThanOrEqual(
      4.5
    )
  })

  it('skips a step that would take the text under 4.5:1', () => {
    expect(contrast('#ffffff', '#767676')).toBeLessThan(4.6)
    expect(
      darkSource({ ink: '#ffffff', paper: '#767676' })
    ).toEqual({ ink: '#ffffff', paper: '#767676' })
  })
})

describe('dark page colours', () => {
  it.each(SCHEMES)(
    'keeps ink and dim readable on the paper for %s',
    (_, settings) => {
      const c = dark(settings)
      for (const token of ['--ink', '--ink-dim'] as const)
        expect(
          contrast(c[token], c['--paper'])
        ).toBeGreaterThanOrEqual(4.5)
    }
  )

  it.each(SCHEMES)(
    'keeps every token readable on the code background for %s',
    (_, settings) => {
      const c = dark(settings)
      for (const token of ['--ink', ...CODE] as const)
        expect(
          contrast(c[token], c['--code-bg'])
        ).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('is a dark page with light text', () => {
    const c = dark(DEFAULT_SETTINGS)
    expect(contrast(c['--paper'], '#000000')).toBeLessThan(
      contrast(c['--ink'], '#000000')
    )
  })
})

describe('darkColours', () => {
  it('is pageColours of darkSource while the text reads', () => {
    expect(darkColours(DEFAULT_SETTINGS)).toEqual(
      pageColours(darkSource(DEFAULT_SETTINGS))
    )
  })

  it.each([
    ['#808080', '#6e6e6e'],
    ['#808080', '#777777'],
    ['#8a8a8a', '#808080']
  ])(
    'keeps light text on the dark paper for ink %s on paper %s',
    (ink, paper) => {
      const c = darkColours({ ink, paper })
      expect(
        contrast(c['--ink'], '#000000')
      ).toBeGreaterThan(contrast(c['--paper'], '#000000'))
    }
  )
})

const name = (k: string) => k.slice(2)

describe('themeVariables', () => {
  it.each(SCHEMES)(
    'gives the light and dark value of every variable for %s',
    (_, settings) => {
      const s = { ...DEFAULT_SETTINGS, ...settings }
      const light = pageColours(s)
      const night = darkColours(s)
      const vars = themeVariables(s)
      expect(Object.keys(vars)).toHaveLength(
        2 * Object.keys(light).length
      )
      for (const k of Object.keys(
        light
      ) as (keyof typeof light)[]) {
        expect(vars[`--light-${name(k)}`]).toBe(light[k])
        expect(vars[`--dark-${name(k)}`]).toBe(night[k])
      }
    }
  )
})

describe('tool.module.css page variables', () => {
  const css = readFileSync(
    new URL('./tool.module.css', import.meta.url),
    'utf8'
  )
  const flat = css.replace(/\s+/g, '')
  const at = '@supports(color:light-dark(#000,#fff))'
  const supports = flat.slice(flat.indexOf(at))
  const keys = Object.keys(pageColours(DEFAULT_SETTINGS))

  it('maps every variable to its light value', () => {
    for (const k of keys)
      expect(css).toContain(
        `${k}: var(--light-${name(k)});`
      )
  })

  it('maps every variable to light-dark() where it is supported', () => {
    expect(flat).toContain(at)
    for (const k of keys)
      expect(supports).toContain(
        `${k}:light-dark(var(--light-${name(k)}),var(--dark-${name(k)}));`
      )
  })
})
