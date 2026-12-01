import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import { PRESETS } from '../presets'
import {
  allControls,
  applyPreset,
  CONTROLS,
  type Control,
  fillPercent,
  inRange,
  shownIn
} from './controls'

const keys = Object.keys(DEFAULT_SETTINGS)

describe('CONTROLS', () => {
  it('has the six headings in order', () => {
    expect(CONTROLS.map((g) => g.heading)).toEqual([
      'Look',
      'Screen',
      'Tone',
      'Wear',
      'Reveal',
      'Fade'
    ])
  })

  it('gives every PrintSettings key exactly one control', () => {
    const controlKeys = allControls().map((c) => c.key)
    expect([...controlKeys].sort()).toEqual(
      [...keys].sort()
    )
  })

  it('has no control for a page key', () => {
    for (const c of allControls()) {
      expect(keys).toContain(c.key)
    }
  })

  it('calls the third mode "Light dots"', () => {
    const mode = allControls().find((c) => c.key === 'mode')
    expect(
      mode?.kind === 'select' && mode.options[2].label
    ).toBe('Light dots')
  })
})

describe('shownIn', () => {
  const angle = allControls().find(
    (c) => c.key === 'angle'
  ) as Control
  const cell = allControls().find(
    (c) => c.key === 'cell'
  ) as Control

  it('shows Angle for one ink and CMYK, not Light dots', () => {
    expect([0, 1, 2].map((m) => shownIn(angle, m))).toEqual(
      [true, true, false]
    )
  })

  it('shows a control without modes in every mode', () => {
    expect([0, 1, 2].every((m) => shownIn(cell, m))).toBe(
      true
    )
  })
})

describe('ranges', () => {
  const byKey = new Map<string, Control>(
    allControls().map((c) => [c.key, c])
  )
  const cases: [string, Record<string, unknown>][] = [
    ['DEFAULT_SETTINGS', { ...DEFAULT_SETTINGS }],
    ...Object.entries(PRESETS).map(
      ([name, preset]) =>
        [name, preset] as [string, Record<string, unknown>]
    )
  ]
  for (const [name, values] of cases) {
    it(`${name} lies inside every control's range`, () => {
      for (const [key, value] of Object.entries(values)) {
        const control = byKey.get(key)
        expect(control, key).toBeDefined()
        expect(
          inRange(control as Control, value),
          `${key} = ${value}`
        ).toBe(true)
      }
    })
  }

  it('rejects out-of-range and wrong-kind values', () => {
    const cell = byKey.get('cell') as Control
    expect(inRange(cell, 1)).toBe(false)
    expect(inRange(cell, 11)).toBe(false)
    expect(inRange(cell, '3')).toBe(false)
    expect(inRange(cell, Number.NaN)).toBe(false)
    const mode = byKey.get('mode') as Control
    expect(inRange(mode, 3)).toBe(false)
    expect(inRange(mode, 0.5)).toBe(false)
    const ink = byKey.get('ink') as Control
    expect(inRange(ink, 'red')).toBe(false)
    expect(inRange(ink, '#12345')).toBe(false)
    expect(inRange(ink, '#1234567')).toBe(false)
    expect(inRange(ink, '#a1B2c3')).toBe(true)
  })
})

describe('applyPreset', () => {
  it('assigns the preset over the current settings', () => {
    const current = { ...DEFAULT_SETTINGS, cell: 9 }
    const next = applyPreset(
      current,
      PRESETS['Reference (navy)']
    )
    expect(next.cell).toBe(3.2)
    expect(next.ink).toBe('#1c2756')
  })

  it('keeps keys the preset leaves out', () => {
    const current = {
      ...DEFAULT_SETTINGS,
      sweepMs: 999,
      printMs: 777,
      fadeStyle: 2 as const
    }
    const next = applyPreset(
      current,
      PRESETS['Reference (navy)']
    )
    expect(next.sweepMs).toBe(999)
    expect(next.printMs).toBe(777)
    expect(next.fadeStyle).toBe(2)
  })

  it('does not change the current object', () => {
    const current = { ...DEFAULT_SETTINGS }
    applyPreset(current, PRESETS['Reference (navy)'])
    expect(current).toEqual(DEFAULT_SETTINGS)
  })
})

describe('fillPercent', () => {
  it('is the value as a percentage of the range', () => {
    expect(fillPercent(0, 0, 1)).toBe('0%')
    expect(fillPercent(0.25, 0, 1)).toBe('25%')
    expect(fillPercent(4.5, 1, 8)).toBe('50%')
    expect(fillPercent(8, 1, 8)).toBe('100%')
  })

  it('clamps values outside the range', () => {
    expect(fillPercent(-1, 0, 1)).toBe('0%')
    expect(fillPercent(2, 0, 1)).toBe('100%')
  })
})
