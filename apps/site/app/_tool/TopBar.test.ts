import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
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
    const icons = bar.match(/<span[^>]*aria-hidden="true"/g)
    expect(icons).toHaveLength(3)
  })

  it('keeps the keyboard shortcuts hint', () => {
    expect(bar).toContain(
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
