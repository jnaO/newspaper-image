import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Usage } from './Usage'

const html = renderToStaticMarkup(createElement(Usage))

describe('Usage', () => {
  it('links the strip to every story, in order', () => {
    const nav =
      /<nav[^>]*>(.*?)<\/nav>/s.exec(html)?.[1] ?? ''
    const anchors = [
      ...nav.matchAll(/href="#([^"]+)"/g)
    ].map(([, id]) => id)
    const stories = [
      ...html.matchAll(/<article[^>]*id="([^"]+)"/g)
    ].map(([, id]) => id)
    expect(stories).toHaveLength(5)
    expect(anchors).toEqual(stories)
  })

  it('heads each story with a kicker and a headline', () => {
    const articles =
      html.match(/<article.*?<\/article>/gs) ?? []
    expect(articles).toHaveLength(5)
    for (const a of articles)
      expect(a).toMatch(/<p[^>]*>[^<]+<\/p>\s*<h3/)
  })
})
