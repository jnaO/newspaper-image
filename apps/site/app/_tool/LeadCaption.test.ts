import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PHOTO_HOLDER } from '../site'
import { LeadCaption } from './LeadCaption'
import { Usage } from './Usage'

const caption = (credit: boolean) =>
  renderToStaticMarkup(
    createElement(LeadCaption, { credit })
  )

describe('LeadCaption', () => {
  it('carries the keyboard shortcuts hint', () => {
    expect(caption(true)).toContain(
      'H hides the panel · Space replays · S scrubs'
    )
  })

  it('credits the sample photos to their holder', () => {
    expect(caption(true)).toContain(
      `Photo © ${PHOTO_HOLDER}`
    )
  })

  it('gives a local photo no credit', () => {
    expect(caption(false)).not.toContain(PHOTO_HOLDER)
  })

  it('names the same holder as the Usage footer', () => {
    expect(
      renderToStaticMarkup(createElement(Usage))
    ).toContain(`© ${PHOTO_HOLDER}, all rights reserved`)
  })
})
