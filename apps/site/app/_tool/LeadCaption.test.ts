import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PHOTO_CREDIT, PHOTO_HOLDER } from '../site'
import { LeadCaption } from './LeadCaption'
import { Usage } from './Usage'

const caption = (credit: boolean, place?: string) =>
  renderToStaticMarkup(
    createElement(LeadCaption, { credit, place })
  )

describe('LeadCaption', () => {
  it('carries the keyboard shortcuts hint', () => {
    expect(caption(true)).toContain(
      'Press H to clear the panel · Space to run the press again · Shift+Space to run it back · S to scrub by hand'
    )
  })

  it('credits the sample photos to their holder', () => {
    expect(caption(true)).toContain(PHOTO_CREDIT)
  })

  it('names the photo when its sample has a caption', () => {
    expect(
      caption(true, 'Croix de Marseilleveyre')
    ).toContain('Croix de Marseilleveyre')
    expect(caption(true)).not.toContain('Croix')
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
