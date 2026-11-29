import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
import { KeysHint, TopBar } from './TopBar'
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

describe('KeysHint', () => {
  it('keeps the keyboard shortcuts hint', () => {
    expect(
      renderToStaticMarkup(createElement(KeysHint))
    ).toContain(
      'H hides the panel · Space replays · S scrubs'
    )
  })
})

describe('Usage footer', () => {
  it('leaves the repo link to the top bar', () => {
    const html = renderToStaticMarkup(createElement(Usage))
    expect(html).not.toContain(REPO_URL)
    expect(html).not.toContain(AUTHOR_URL)
  })
})
