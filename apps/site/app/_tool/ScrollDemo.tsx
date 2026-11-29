'use client'

import { NewspaperImage } from 'newspaper-image'
import { useEffect, useRef, useState } from 'react'

import { scrollFade } from './scrollFade'
import styles from './tool.module.css'

export function ScrollDemo() {
  const figure = useRef<HTMLElement>(null)
  const [fade, setFade] = useState(0)

  useEffect(() => {
    const update = () => {
      const top =
        figure.current?.getBoundingClientRect().top
      if (top !== undefined)
        setFade(scrollFade(top, window.innerHeight))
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
        fade={fade}
      />
      <figcaption>
        Scroll to see the print fade to the clean photo.
      </figcaption>
    </figure>
  )
}
