import { readFileSync } from 'node:fs'
import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
import { Folio } from './Masthead'
import {
  contrast,
  darkColours,
  mix,
  pageColours
} from './pageColours'
import { TopBar } from './TopBar'
import { Usage } from './Usage'

const bar = renderToStaticMarkup(createElement(TopBar))
const folio = renderToStaticMarkup(createElement(Folio))

const VOID = new Set([
  'br',
  'hr',
  'img',
  'input',
  'meta',
  'link'
])

// The aria-hidden state of every ancestor of each opening tag named `tag`.
function ancestorsHidden(html: string, tag: string) {
  const stack: { name: string; hidden: boolean }[] = []
  const found: boolean[][] = []
  for (const [whole, close, name] of html.matchAll(
    /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/g
  )) {
    if (close) {
      stack.pop()
      continue
    }
    if (name === tag)
      found.push(stack.map((open) => open.hidden))
    if (VOID.has(name) || whole.endsWith('/>')) continue
    stack.push({
      name,
      hidden: whole.includes('aria-hidden="true"')
    })
  }
  return found
}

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

describe('Folio', () => {
  it('holds the same three links in order', () => {
    expect(links(folio)).toEqual(links(bar))
    expect(links(folio)).toHaveLength(3)
  })

  it('keeps its nav out of any aria-hidden element', () => {
    const navs = ancestorsHidden(folio, 'nav')
    expect(navs).toHaveLength(1)
    expect(navs[0]).not.toContain(true)
  })

  it('hides the running head from assistive tech', () => {
    expect(folio).toMatch(
      /<p[^>]*aria-hidden="true"[^>]*>[^<]*Second page/
    )
  })

  it('notes each link outside its name and keeps the art decorative', () => {
    expect(folio).toMatch(
      /<\/a><span[^>]*>the source<\/span>/
    )
    for (const img of folio.match(/<img[^>]*>/g) ?? [])
      expect(img).toContain('alt=""')
  })

  it('sets the icon in the nav after the three links', () => {
    const nav = folio.slice(
      folio.indexOf('<nav'),
      folio.indexOf('</nav>')
    )
    expect(nav.lastIndexOf('<img')).toBeGreaterThan(
      nav.lastIndexOf('</p>')
    )
  })

  it('stays a <div>, never a <section>', () => {
    expect(folio).toMatch(/^<div /)
    expect(folio).not.toContain('<section')
  })
})

describe('Usage footer', () => {
  it('leaves the repo link to the top bar', () => {
    const html = renderToStaticMarkup(createElement(Usage))
    expect(html).not.toContain(REPO_URL)
    expect(html).not.toContain(AUTHOR_URL)
  })

  it('ends with the site icon, decorative, from the same source as the band', () => {
    const html = renderToStaticMarkup(createElement(Usage))
    const footer = html.slice(html.lastIndexOf('<footer'))
    const icons = footer.match(/<img[^>]*>/g) ?? []
    expect(icons).toHaveLength(1)
    expect(icons[0]).toContain('alt=""')
    expect(icons[0]).toContain('src="/icon.svg"')
    expect(footer.lastIndexOf('<img')).toBeGreaterThan(
      footer.lastIndexOf('</p>')
    )
    expect(folio).toContain('src="/icon.svg"')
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

function block(at: string) {
  const start = css.indexOf(at)
  if (start < 0) return ''
  let depth = 0
  for (
    let i = css.indexOf('{', start);
    i < css.length;
    i++
  ) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0)
      return css.slice(css.indexOf('{', start) + 1, i)
  }
  return ''
}

const WIDE_FOOTER =
  '@media (min-width: 43.75rem) and (max-width: 149.99rem)'

describe('One set of links per layout', () => {
  const spread = block('@media (min-width: 150rem)')
  const outside = css.replace(spread, '')

  it('drops the pill and the bar offset on the spread', () => {
    expect(
      value(declarations('.topBar', spread), 'display')
    ).toBe('none')
    // --bar is used inside calc(), where a unitless 0 is invalid.
    expect(
      value(declarations('.paper', spread), '--bar')
    ).toMatch(/^0(px|rem)$/)
  })

  it("keeps a band link's own focus outline where :has() is unsupported", () => {
    const has = block('@supports selector(:has(a))')
    expect(
      value(
        declarations('.entry a:focus-visible', has),
        'outline'
      )
    ).toBe('none')
    expect(
      value(
        declarations(
          '.entry a:focus-visible',
          css.replace(has, '')
        ),
        'outline'
      )
    ).toBeUndefined()
  })

  it("sizes page 2's band from the shared row, not from its content", () => {
    expect(
      value(
        declarations('.folioBand', spread),
        'container-type'
      )
    ).toBe('size')
    expect(
      value(declarations('.folioBand', spread), 'flex')
    ).toBe('1')
    expect(spread).not.toContain('--cut')
  })

  it('lays the footer out around the icon only below the spread', () => {
    const below = block('@media (max-width: 149.99rem)')
    const wide = block(WIDE_FOOTER)
    const rest = css.replace(below, '').replace(wide, '')
    expect(
      value(declarations('.footer', below), 'display')
    ).toBe('grid')
    expect(
      value(declarations('.footer', rest), 'display')
    ).toBeUndefined()
    expect(declarations('.footer p', rest)).toBe('')
    expect(
      value(declarations('.endIcon', below), 'grid-column')
    ).toBe('2')
  })

  it('sets the end icon left of the footer, two footer lines tall, where each sentence fits on one line', () => {
    const wide = block(WIDE_FOOTER)
    const twoLines =
      'calc(var(--footer-size) * var(--footer-leading) * 2)'
    expect(
      value(declarations('.footer'), 'font-size')
    ).toBe('var(--footer-size)')
    expect(
      value(declarations('.footer', wide), 'line-height')
    ).toBe('var(--footer-leading)')
    expect(
      value(declarations('.endIcon', wide), 'grid-column')
    ).toBe('1')
    expect(
      value(declarations('.endIcon', wide), 'width')
    ).toBe(twoLines)
    expect(
      value(declarations('.endIcon', wide), 'height')
    ).toBe(twoLines)
    expect(
      value(declarations('.footer p', wide), 'margin')
    ).toBe('0')
  })

  it('shows the page-end icon only outside the spread', () => {
    expect(
      value(declarations('.endIcon', spread), 'display')
    ).toBe('none')
    expect(
      value(declarations('.endIcon', outside), 'display')
    ).toBe('block')
  })

  it('shows the folio only on the spread', () => {
    expect(
      value(declarations('.folio', outside), 'display')
    ).toBe('none')
    expect(
      value(declarations('.folio', spread), 'display')
    ).toBe('flex')
    expect(
      value(declarations('.topBar', outside), 'display')
    ).not.toBe('none')
  })
})
