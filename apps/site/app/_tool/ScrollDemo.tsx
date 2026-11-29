'use client'

import { NewspaperImage } from 'newspaper-image'
import { useEffect, useRef, useState } from 'react'

import { PHOTO_CREDIT } from '../site'
import { usePrintSettings } from './printContext'
import { scrollFade } from './scrollFade'
import styles from './tool.module.css'

export function ScrollDemo() {
  const figure = useRef<HTMLElement>(null)
  const [fade, setFade] = useState(0)
  const settings = usePrintSettings()

  useEffect(() => {
    const update = () => {
      const top =
        figure.current?.getBoundingClientRect().top
      if (top === undefined) return
      const room =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY
      setFade(
        scrollFade(top, window.innerHeight, top - room)
      )
    }
    update()
    window.addEventListener('scroll', update, {
      passive: true
    })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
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
