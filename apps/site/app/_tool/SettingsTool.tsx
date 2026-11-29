'use client'

import { NewspaperImage } from 'newspaper-image'
import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { useEffect, useState } from 'react'

import styles from './tool.module.css'

const WEBGL_MESSAGE =
  "This browser can't show the print. Try another browser, or turn on hardware acceleration in its settings."

function hasWebGl2() {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2')
  if (!gl) return false
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return true
}

export function SettingsTool() {
  const [webgl, setWebgl] = useState(true)
  useEffect(() => setWebgl(hasWebGl2()), [])

  return (
    <main className={styles.root}>
      <section className={styles.preview}>
        <NewspaperImage
          className={styles.print}
          src="/samples/forest.jpg"
          fromSrc="/samples/bg.jpg"
          alt="A forest, printed as newsprint"
          position={[0, 0.5]}
          settings={DEFAULT_SETTINGS}
        />
        {webgl ? null : (
          <p role="alert" className={styles.alert}>
            {WEBGL_MESSAGE}
          </p>
        )}
      </section>
    </main>
  )
}
