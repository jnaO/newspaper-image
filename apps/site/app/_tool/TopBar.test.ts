import { readFileSync } from 'node:fs'
import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
import {
  contrast,
  darkColours,
  mix,
  pageColours
} from './pageColours'
import { TopBar } from './TopBar'
import { Usage } from './Usage'

const bar = renderToStaticMarkup(createElement(TopBar))

function links(html: string) {
  return [
    ...html.matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g)
  ].map(([, href, inner]) => ({
    href,
    text: inner
      .replace(/<[^>]*>/g, '')
      .replace(/\p{Co}/gu, '')
  }))
}

describe('TopBar', () => {
  it('links GitHub, npm and jnao.se by name', () => {
    expect(links(bar)).toEqual([
      { href: REPO_URL, text: 'GitHub' },
      { href: NPM_URL, text: 'npm' },
      { href: AUTHOR_URL, text: 'jnao.se' }
    ])
  })

  it('hides each icon from assistive tech', () => {
    const glyphs = bar.match(
      /<span[^>]*aria-hidden="true"/g
    )
    const marks = bar.match(/<svg[^>]*aria-hidden="true"/g)
    expect(glyphs).toHaveLength(2)
    expect(marks).toHaveLength(1)
  })

  it('sets npm in nf-dev-npm and jnao.se as the logo mark', () => {
    expect(bar).toContain('\uE71E')
    expect(bar).not.toContain('\u{F06F4}')
    expect(bar).not.toContain('\uF0AC')
    expect(bar).toMatch(/<svg[^>]*viewBox="0 0 994 981"/)
  })

  it('holds only the links', () => {
    expect(bar).not.toContain('Space replays')
  })
})

describe('Usage footer', () => {
  it('leaves the repo link to the top bar', () => {
    const html = renderToStaticMarkup(createElement(Usage))
    expect(html).not.toContain(REPO_URL)
    expect(html).not.toContain(AUTHOR_URL)
  })
})

const read = (file: string) =>
  readFileSync(
    new URL(file, import.meta.url),
    'utf8'
  ).replace(/\/\*[\s\S]*?\*\//g, '')
const css = read('./tool.module.css')
const globals = read('../globals.css')
const flat = css
  .replace(/\s+/g, ' ')
  .replace(/\( /g, '(')
  .replace(/ \)/g, ')')
const COLOR_MIX =
  '@supports (background: color-mix(in srgb, red 50%, transparent))'
const DARK = '@media (prefers-color-scheme: dark)'

function declarations(selector: string, sheet = css) {
  return [...sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors
        .split(',')
        .map((s) => s.trim())
        .includes(selector)
    )
    .map(([, , body]) =>
      body
        .replace(/\s+/g, ' ')
        .replace(/\( /g, '(')
        .replace(/ \)/g, ')')
    )
    .join(' ')
}

function value(body: string, property: string) {
  return body.match(
    new RegExp(`(?:^|[;{\\s])${property}:\\s*([^;]+);`)
  )?.[1]
}

describe('TopBar glass', () => {
  const glass = declarations('.links::before')

  it('blurs behind the pill and its corners in one layer', () => {
    expect(value(glass, 'backdrop-filter')).toMatch(
      /blur\(/
    )
    expect(value(glass, '-webkit-backdrop-filter')).toBe(
      value(glass, 'backdrop-filter')
    )
    expect(value(glass, 'inset')).toBe(
      '0 calc(-1 * var(--fillet))'
    )
  })

  it('tints with color-mix() only where it is supported', () => {
    expect(value(glass, 'background')).toBe('var(--paper)')
    const at = flat.indexOf(COLOR_MIX)
    expect(at).toBeGreaterThan(-1)
    expect(flat.slice(0, at)).not.toContain(
      'color-mix(in srgb, var(--paper)'
    )
  })

  it('keeps the ink at 4.5:1 on the glass over black and white', () => {
    const tint = (from: number) =>
      Number(
        flat
          .slice(from)
          .match(/var\(--paper\) (\d+)%, transparent/)?.[1]
      ) / 100
    const themes = [
      [
        pageColours(DEFAULT_SETTINGS),
        tint(flat.indexOf(COLOR_MIX))
      ],
      [
        darkColours(DEFAULT_SETTINGS),
        tint(flat.indexOf(DARK))
      ]
    ] as const
    expect(flat.indexOf(DARK)).toBeGreaterThan(
      flat.indexOf(COLOR_MIX)
    )
    for (const [colours, t] of themes)
      for (const backdrop of ['#000000', '#ffffff'])
        expect(
          contrast(
            colours['--ink'],
            mix(colours['--paper'], backdrop, 1 - t)
          )
        ).toBeGreaterThanOrEqual(4.5)
  })

  it('cuts the shape with a mask in both syntaxes', () => {
    expect(value(glass, 'mask')).toBeDefined()
    expect(value(glass, '-webkit-mask')).toBe(
      value(glass, 'mask')
    )
  })

  it('leaves no backdrop root between the glass and the page', () => {
    expect(
      value(declarations('.links'), 'background')
    ).toBeUndefined()
    const ancestors = [
      ...[
        '.root',
        '.pairingC',
        '.paper',
        '.topBar',
        '.links'
      ].map((selector) => [
        selector,
        declarations(selector)
      ]),
      ...['html', 'body'].map((selector) => [
        selector,
        declarations(selector, globals)
      ])
    ]
    for (const [selector, body] of ancestors)
      for (const property of [
        'backdrop-filter',
        '-webkit-backdrop-filter',
        'filter',
        'opacity',
        'mask',
        '-webkit-mask',
        'clip-path',
        'mix-blend-mode',
        'will-change'
      ])
        expect(
          value(body, property),
          `${selector} ${property}`
        ).toBeUndefined()
  })

  it('sets the links in the page ink', () => {
    expect(value(declarations('.topBar'), 'color')).toBe(
      'var(--ink)'
    )
  })
})
