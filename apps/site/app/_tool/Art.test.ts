import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PHOTO_CREDIT } from '../site'
import { Art } from './Art'
import { SAMPLES } from './Photos'

const art = (sample: string) =>
  renderToStaticMarkup(createElement(Art, { sample }))

describe('Art', () => {
  it('captions the bg sample with its place and the credit', () => {
    const html = art('bg')
    const caption =
      /<figcaption[^>]*>(.*?)<\/figcaption>/s.exec(
        html
      )?.[1]
    expect(caption).toContain('Croix de Marseilleveyre')
    expect(caption).toContain(PHOTO_CREDIT)
    expect(caption?.indexOf('Croix')).toBeLessThan(
      caption?.indexOf(PHOTO_CREDIT) ?? 0
    )
  })

  it('takes the caption from the sample data', () => {
    expect(
      SAMPLES.find((s) => s.id === 'bg')?.caption
    ).toBe('Croix de Marseilleveyre')
  })

  it('names the place in the bg alt text', () => {
    expect(art('bg')).toContain(
      'alt="The Croix de Marseilleveyre, printed as newsprint"'
    )
  })
})
