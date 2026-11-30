import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { SettingsTool } from './SettingsTool'

describe('SettingsTool', () => {
  it('renders the bar slot first inside the paper', () => {
    const html = renderToStaticMarkup(
      createElement(SettingsTool, {
        bar: createElement('b', { id: 'bar' })
      })
    )
    expect(html).toMatch(
      /<div class="[^"]*paper[^"]*" style="[^"]*"><b id="bar"><\/b><div class="[^"]*front/
    )
  })
})
