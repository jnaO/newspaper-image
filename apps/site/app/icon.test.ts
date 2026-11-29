import { readFileSync } from 'node:fs'

import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

const svg = readFileSync(
  new URL('./icon.svg', import.meta.url),
  'utf8'
)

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
    for (const fill of ['#ffed0d', '#00a8ed', '#eb148c']) {
      expect(circlesIn(group(fill))).toBe(10)
    }
  })

  it('draws 45 dots in all', () => {
    expect(circlesIn(svg)).toBe(45)
  })
})

describe('apple-icon.png', () => {
  it('is 180 by 180 pixels', () => {
    const png = readFileSync(
      new URL('./apple-icon.png', import.meta.url)
    )
    expect(png.readUInt32BE(16)).toBe(180)
    expect(png.readUInt32BE(20)).toBe(180)
  })
})
