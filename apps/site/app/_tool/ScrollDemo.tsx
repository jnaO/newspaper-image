'use client'

import { NewspaperImage } from 'newspaper-image'
import { useEffect, useRef, useState } from 'react'

import { PHOTO_CREDIT } from '../site'
import { usePrintSettings } from './printContext'
import { scrollFadeWithin } from './scrollFade'
import styles from './tool.module.css'

// The nearest ancestor that scrolls on its own (a page of the
// two-page spread), or null for the window.
function scrollerOf(el: HTMLElement) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p)
    if (overflowY === 'auto' || overflowY === 'scroll')
      return p
  }
  return null
}

export function ScrollDemo() {
  const figure = useRef<HTMLElement>(null)
  const [fade, setFade] = useState(0)
  const settings = usePrintSettings()

  useEffect(() => {
    const update = () => {
      const el = figure.current
      if (!el) return
      const scroller = scrollerOf(el)
      const view = scroller
        ? {
            top: scroller.getBoundingClientRect().top,
            height: scroller.clientHeight,
            scrollHeight: scroller.scrollHeight,
            scrollTop: scroller.scrollTop
          }
        : {
            top: 0,
            height: window.innerHeight,
            scrollHeight:
              document.documentElement.scrollHeight,
            scrollTop: window.scrollY
          }
      setFade(
        scrollFadeWithin(
          el.getBoundingClientRect().top,
          view
        )
      )
    }
    update()
    document.addEventListener('scroll', update, {
      capture: true,
      passive: true
    })
    window.addEventListener('resize', update)
    return () => {
      document.removeEventListener('scroll', update, {
        capture: true
      })
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <figure ref={figure} className={styles.demo}>
      <NewspaperImage
        className={styles.demoImage}
        src="/samples/fireweed.jpg"
        alt="Fireweed, printed as newsprint and fading to the clean photo as you scroll"
        settings={settings}
        fade={fade}
      />
      <figcaption>
        Scroll on, and the print gives way to the clean
        photograph.
        <span className={styles.credit}>
          {PHOTO_CREDIT}
        </span>
      </figcaption>
    </figure>
  )
}
