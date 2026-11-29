'use client'

import { NewspaperImage } from 'newspaper-image'
import { useState } from 'react'

import styles from '../check.module.css'
import own from './component.module.css'

// bg.jpg → forest.jpg in the check page's `.images` box, as the
// images scene prints them.
export function ComponentControls() {
  const [reveal, setReveal] = useState(1)
  const [fade, setFade] = useState(0)
  return (
    <>
      <NewspaperImage
        className={styles.images}
        src="/samples/forest.jpg"
        fromSrc="/samples/bg.jpg"
        alt="A landscape photo that turns into a forest as the reveal slider moves"
        width={2400}
        height={1176}
        reveal={reveal}
        fade={fade}
      />
      <div className={own.controls}>
        <label htmlFor="reveal">
          reveal {reveal.toFixed(2)}
        </label>
        <input
          id="reveal"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={reveal}
          onChange={(e) =>
            setReveal(e.target.valueAsNumber)
          }
        />
        <label htmlFor="fade">fade {fade.toFixed(2)}</label>
        <input
          id="fade"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={fade}
          onChange={(e) => setFade(e.target.valueAsNumber)}
        />
      </div>
    </>
  )
}
