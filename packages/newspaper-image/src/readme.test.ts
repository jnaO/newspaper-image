import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { DEFAULT_SETTINGS } from './core/settings.js'

const README = readFileSync(
  new URL('../../../README.md', import.meta.url),
  'utf8'
)

// The key and default cells of each row in the "## Settings" table.
function settingsRows(): [string, string][] {
  const section = README.split(/^## /m).find((s) =>
    s.startsWith('Settings\n')
  )
  if (!section)
    throw new Error('README has no Settings section')
  return [
    ...section.matchAll(
      /^\|\s*`(\w+)`\s*\|\s*([^|]*?)\s*\|/gm
    )
  ].map((m) => [m[1], m[2]])
}

describe('README settings table', () => {
  it('lists every setting, in DEFAULT_SETTINGS order', () => {
    expect(settingsRows().map(([key]) => key)).toEqual(
      Object.keys(DEFAULT_SETTINGS)
    )
  })

  it('writes each default bare, as DEFAULT_SETTINGS has it', () => {
    expect(Object.fromEntries(settingsRows())).toEqual(
      Object.fromEntries(
        Object.entries(DEFAULT_SETTINGS).map(([k, v]) => [
          k,
          String(v)
        ])
      )
    )
  })
})
