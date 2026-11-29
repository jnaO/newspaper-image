import { describe, expect, it } from 'vitest'

import { DEFAULT_SETTINGS } from './core/settings.js'
import {
  placementStyle,
  settingsKey,
  splitSettings
} from './props.js'

describe('splitSettings', () => {
  it('splits the PrintSettings keys off the other props', () => {
    const [settings, rest] = splitSettings({
      cell: 4,
      paper: '#ffffff',
      mode: 2,
      width: 300,
      loading: 'lazy' as const,
      'data-x': 'y'
    })
    expect(settings).toEqual({
      cell: 4,
      paper: '#ffffff',
      mode: 2
    })
    expect(rest).toEqual({
      width: 300,
      loading: 'lazy',
      'data-x': 'y'
    })
  })

  it('splits off every PrintSettings key', () => {
    const [settings, rest] = splitSettings({
      ...DEFAULT_SETTINGS
    })
    expect(settings).toEqual(DEFAULT_SETTINGS)
    expect(rest).toEqual({})
  })

  it('leaves out keys whose value is undefined', () => {
    const [settings] = splitSettings({
      cell: undefined,
      angle: 30
    })
    expect(settings).toEqual({ angle: 30 })
  })
})

describe('placementStyle', () => {
  it('maps fit and position to object-fit and object-position', () => {
    expect(placementStyle('cover', [0, 0.5])).toEqual({
      objectFit: 'cover',
      objectPosition: '0% 50%'
    })
    expect(placementStyle('fill', [1, 0.25])).toEqual({
      objectFit: 'fill',
      objectPosition: '100% 25%'
    })
  })
})

describe('settingsKey', () => {
  it('is the same for equal settings in new objects', () => {
    expect(settingsKey({ ...DEFAULT_SETTINGS })).toBe(
      settingsKey({ ...DEFAULT_SETTINGS })
    )
  })

  it('differs when any value differs', () => {
    const base = settingsKey(DEFAULT_SETTINGS)
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      const value =
        DEFAULT_SETTINGS[
          key as keyof typeof DEFAULT_SETTINGS
        ]
      const changed =
        typeof value === 'string' ? '#000001' : value + 1
      expect(
        settingsKey({
          ...DEFAULT_SETTINGS,
          [key]: changed
        }),
        key
      ).not.toBe(base)
    }
  })

  it('does not depend on key order', () => {
    const reversed = Object.fromEntries(
      Object.entries(DEFAULT_SETTINGS).reverse()
    ) as typeof DEFAULT_SETTINGS
    expect(settingsKey(reversed)).toBe(
      settingsKey(DEFAULT_SETTINGS)
    )
  })
})
