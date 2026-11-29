import { readFileSync } from 'node:fs'

import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import { PRESETS } from '../presets'
import { applyPreset } from './controls'
import {
  exportJson,
  exportTs,
  usageSnippet
} from './exportCode'

const fixture = (name: string) =>
  readFileSync(
    new URL(`../component/${name}`, import.meta.url),
    'utf8'
  )

const fixtureSettings = JSON.parse(
  fixture('settings.json')
) as PrintSettings

describe('exportJson', () => {
  it('equals the committed settings.json byte for byte', () => {
    expect(exportJson(fixtureSettings)).toBe(
      fixture('settings.json')
    )
  })

  it('round-trips the defaults and every preset', () => {
    const all: PrintSettings[] = [
      { ...DEFAULT_SETTINGS },
      ...Object.values(PRESETS).map((p) =>
        applyPreset({ ...DEFAULT_SETTINGS }, p)
      )
    ]
    for (const s of all) {
      expect(JSON.parse(exportJson(s))).toEqual(s)
    }
  })

  it('has every key', () => {
    expect(
      Object.keys(JSON.parse(exportJson(DEFAULT_SETTINGS)))
    ).toEqual(Object.keys(DEFAULT_SETTINGS))
  })
})

describe('exportTs', () => {
  it('equals the committed settings.ts byte for byte', () => {
    expect(exportTs(fixtureSettings)).toBe(
      fixture('settings.ts')
    )
  })

  it('imports the type, then exports the object', () => {
    const text = exportTs(DEFAULT_SETTINGS)
    expect(
      text.startsWith(
        "import type { PrintSettings } from 'newspaper-image'\n\nexport const settings: PrintSettings = {\n"
      )
    ).toBe(true)
    expect(text.endsWith('\n}\n')).toBe(true)
  })

  it('writes strings with single quotes, and no semicolons or trailing commas', () => {
    const text = exportTs(DEFAULT_SETTINGS)
    expect(text).toContain("  ink: '#161616',\n")
    expect(text).not.toContain(';')
    expect(text).not.toContain('"')
    expect(text).toContain('  fadeStyle: 0\n}')
  })
})

describe('usageSnippet', () => {
  it('names the JSON import for json', () => {
    const text = usageSnippet('json')
    expect(text).toContain(
      "import settings from './settings.json'"
    )
    expect(text).not.toContain("from './settings'")
  })

  it('names the TS import for ts', () => {
    const text = usageSnippet('ts')
    expect(text).toContain(
      "import { settings } from './settings'"
    )
    expect(text).not.toContain('settings.json')
  })

  it('renders NewspaperImage with the settings', () => {
    for (const format of ['json', 'ts'] as const) {
      const text = usageSnippet(format)
      expect(text).toContain(
        "import { NewspaperImage } from 'newspaper-image'"
      )
      expect(text).toContain('src="/your-photo.jpg"')
      expect(text).toContain('alt="Describe your photo"')
      expect(text).toContain('settings={settings}')
    }
  })
})
