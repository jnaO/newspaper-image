'use client'

import { NewspaperImage } from 'newspaper-image'
import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from 'newspaper-image/core'
import { useEffect, useState } from 'react'

import { PRESETS } from '../presets'
import { applyPreset } from './controls'
import { Panel } from './Panel'
import { readStored, STORE_KEY } from './stored'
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

  const [settings, setSettings] = useState<PrintSettings>({
    ...DEFAULT_SETTINGS
  })
  const [panelHidden, setPanelHidden] = useState(false)

  useEffect(() => {
    try {
      setSettings(
        readStored(localStorage.getItem(STORE_KEY))
      )
    } catch {}
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.matches('input, select')) return
      if (e.key === 'h' || e.key === 'H')
        setPanelHidden((hidden) => !hidden)
    }
    window.addEventListener('keydown', onKey)
    return () =>
      window.removeEventListener('keydown', onKey)
  }, [])

  const update = (next: PrintSettings) => {
    setSettings(next)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next))
    } catch {}
  }

  return (
    <main className={styles.root}>
      <section className={styles.preview}>
        <NewspaperImage
          className={styles.print}
          src="/samples/forest.jpg"
          fromSrc="/samples/bg.jpg"
          alt="A forest, printed as newsprint"
          position={[0, 0.5]}
          settings={settings}
        />
        <Panel
          settings={settings}
          hidden={panelHidden}
          onChange={(key, value) =>
            update({ ...settings, [key]: value })
          }
          onPreset={(name) =>
            update(applyPreset(settings, PRESETS[name]))
          }
          onReset={() => update({ ...DEFAULT_SETTINGS })}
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
