import { readFileSync } from 'node:fs'

import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

const svg = readFileSync(
  new URL('./icon.svg', import.meta.url),
  'utf8'
)

const shader = readFileSync(
  new URL(
    '../../../packages/newspaper-image/src/core/printShader.ts',
    import.meta.url
  ),
  'utf8'
)

const plateHex = (plate: 'cc' | 'mm' | 'yy') => {
  const line = shader.match(
    new RegExp(
      `col \\*= mix\\(vec3\\(1\\.\\), vec3\\(([^)]*)\\), ${plate}\\)`
    )
  )
  const channels = (line?.[1] ?? '').split(',').map(Number)
  return `#${channels
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}

const circlesIn = (markup: string) =>
  markup.match(/<circle /g)?.length ?? 0

const group = (fill: string) => {
  const match = svg.match(
    new RegExp(`<g fill="${fill}"[^>]*>(.*?)</g>`, 's')
  )
  return match?.[1] ?? ''
}

describe('icon.svg', () => {
  it('is a square 16-unit drawing titled newspaper-image', () => {
    expect(svg).toContain('viewBox="0 0 16 16"')
    expect(svg).toContain('<title>newspaper-image</title>')
  })

  it('sets no intrinsic width or height', () => {
    const root = svg.match(/<svg[^>]*>/)?.[0] ?? ''
    expect(root).not.toMatch(/\swidth=|\sheight=/)
  })

  it('fills the square with the default paper', () => {
    expect(svg).toContain(
      `<rect width="16" height="16" fill="${DEFAULT_SETTINGS.paper}"`
    )
  })

  it('draws the black dots in the default ink', () => {
    expect(circlesIn(group(DEFAULT_SETTINGS.ink))).toBe(15)
  })

  it('overprints ten dots each in yellow, cyan and magenta', () => {
    for (const fill of [
      plateHex('yy'),
      plateHex('cc'),
      plateHex('mm')
    ]) {
      expect(circlesIn(group(fill))).toBe(10)
    }
  })

  it('draws 45 dots in all', () => {
    expect(circlesIn(svg)).toBe(45)
  })
})

describe('apple-icon.png', () => {
  const png = readFileSync(
    new URL('./apple-icon.png', import.meta.url)
  )

  it('has the PNG signature', () => {
    expect(png.subarray(0, 8)).toEqual(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
      ])
    )
  })

  it('is 180 by 180 pixels', () => {
    expect(png.readUInt32BE(16)).toBe(180)
    expect(png.readUInt32BE(20)).toBe(180)
  })

  it('has no alpha channel', () => {
    expect([0, 2]).toContain(png[25])
  })
})
