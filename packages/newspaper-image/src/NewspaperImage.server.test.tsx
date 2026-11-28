import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { NewspaperImage } from './NewspaperImage.js'

const parse = (html: string) => {
  const img = html.match(/<img [^>]*>/)?.[0] ?? ''
  const canvas = html.match(/<canvas [^>]*>/)?.[0] ?? ''
  const root = html.match(/<span [^>]*>/)?.[0] ?? ''
  return { img, canvas, root }
}

describe('NewspaperImage server render', () => {
  it('renders where window and document do not exist', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
    expect(
      renderToString(<NewspaperImage src="/a.jpg" alt="" />)
    ).toContain('<canvas')
  })

  it('renders the img with its alt and image attributes', () => {
    const { img } = parse(
      renderToString(
        <NewspaperImage
          src="/a.jpg"
          alt="A forest"
          srcSet="/a-640.jpg 640w, /a-1280.jpg 1280w"
          sizes="50vw"
          width={640}
          height={360}
          loading="lazy"
          fit="fill"
          position={[0, 0.5]}
        />
      )
    )
    expect(img).toContain('src="/a.jpg"')
    expect(img).toContain('alt="A forest"')
    expect(img).toContain(
      'srcSet="/a-640.jpg 640w, /a-1280.jpg 1280w"'
    )
    expect(img).toContain('sizes="50vw"')
    expect(img).toContain('width="640"')
    expect(img).toContain('height="360"')
    expect(img).toContain('loading="lazy"')
    expect(img).toContain('object-fit:fill')
    expect(img).toContain('object-position:0% 50%')
  })

  it('places the image centred and covering by default', () => {
    const { img } = parse(
      renderToString(<NewspaperImage src="/a.jpg" alt="" />)
    )
    expect(img).toContain('object-fit:cover')
    expect(img).toContain('object-position:50% 50%')
  })

  it('renders an aria-hidden canvas with no settings attributes', () => {
    const { canvas, img } = parse(
      renderToString(
        <NewspaperImage
          src="/a.jpg"
          alt="A forest"
          cell={4}
          paper="#ffffff"
          mode={2}
          settings={{ angle: 30 }}
          reveal={0.5}
          fade={0.2}
        />
      )
    )
    expect(canvas).toContain('aria-hidden="true"')
    expect(canvas).toContain('pointer-events:none')
    for (const attr of [
      'cell',
      'paper',
      'mode',
      'settings',
      'angle',
      'reveal',
      'fade'
    ]) {
      expect(canvas).not.toContain(`${attr}=`)
      expect(img).not.toContain(`${attr}=`)
    }
  })

  it('puts className and style on the root span', () => {
    const html = renderToString(
      <NewspaperImage
        src="/a.jpg"
        alt=""
        className="photo"
        style={{ width: 300 }}
      />
    )
    const { root, img } = parse(html)
    expect(root).toContain('class="photo"')
    expect(root).toContain('width:300px')
    expect(root).toContain('position:relative')
    expect(img).not.toContain('class=')
  })
})
