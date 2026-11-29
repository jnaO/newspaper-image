'use client'

import { NewspaperImage } from 'newspaper-image'
import {
  clamp01,
  DEFAULT_SETTINGS,
  type PrintSettings,
  totalMs
} from 'newspaper-image/core'
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'

import { PRESETS } from '../presets'
import { applyPreset } from './controls'
import { Panel } from './Panel'
import { keyAction, revealAt } from './playback'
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
  const [reveal, setReveal] = useState(1)
  const [fade, setFade] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [scrub, setScrub] = useState(false)
  const [printIn, setPrintIn] = useState(false)
  const [printKey, setPrintKey] = useState(0)

  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const speedRef = useRef(speed)
  speedRef.current = speed
  const frame = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }, [])

  const play = useCallback(
    (direction: 1 | -1, run = settingsRef.current) => {
      stop()
      const duration = totalMs(run) * speedRef.current
      const start = performance.now()
      setReveal(direction > 0 ? 0 : 1)
      const tick = (now: number) => {
        const step = revealAt(
          now - start,
          duration,
          direction
        )
        setReveal(step.reveal)
        frame.current = step.done
          ? 0
          : requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [stop]
  )

  useEffect(() => {
    let stored = settingsRef.current
    try {
      stored = readStored(localStorage.getItem(STORE_KEY))
    } catch {}
    settingsRef.current = stored
    setSettings(stored)
    play(1, stored)
    return stop
  }, [play, stop])

  const update = (next: PrintSettings) => {
    settingsRef.current = next
    setSettings(next)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next))
    } catch {}
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const action = keyAction(
        e.key,
        (e.target as HTMLElement | null)?.tagName ?? null
      )
      if (action === 'hide') setPanelHidden((h) => !h)
      if (action === 'replay') {
        e.preventDefault()
        play(1)
      }
      if (action === 'scrub') setScrub((on) => !on)
    }
    window.addEventListener('keydown', onKey)
    return () =>
      window.removeEventListener('keydown', onKey)
  }, [play])

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (
      !scrub ||
      (e.target as Element).closest('[data-panel]')
    )
      return
    stop()
    const box = e.currentTarget.getBoundingClientRect()
    setReveal(clamp01((e.clientX - box.left) / box.width))
  }

  const total = totalMs(settings)
  const readout = `t = ${Math.round(reveal * total)} / ${Math.round(total)} ms`

  return (
    <main className={styles.root}>
      <section
        className={styles.preview}
        onPointerMove={onPointerMove}
      >
        <NewspaperImage
          key={printKey}
          className={styles.print}
          src="/samples/forest.jpg"
          fromSrc="/samples/bg.jpg"
          alt="A forest, printed as newsprint"
          position={[0, 0.5]}
          settings={settings}
          reveal={reveal}
          fade={fade}
          printIn={printIn}
        />
        <p className={styles.hint}>
          H hides the panel · Space replays · S scrubs
        </p>
        <Panel
          settings={settings}
          hidden={panelHidden}
          onChange={(key, value) =>
            update({ ...settings, [key]: value })
          }
          onPreset={(name) => {
            const next = applyPreset(
              settings,
              PRESETS[name]
            )
            update(next)
            play(1, next)
          }}
          onReset={() => {
            const next = { ...DEFAULT_SETTINGS }
            update(next)
            play(1, next)
          }}
          speed={speed}
          onSpeed={setSpeed}
          fade={fade}
          onFade={setFade}
          scrub={scrub}
          readout={readout}
          onReveal={() => play(1)}
          onLeave={() => play(-1)}
          onScrub={() => setScrub((on) => !on)}
          onPrintIn={() => {
            setPrintIn(true)
            setPrintKey((k) => k + 1)
          }}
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
