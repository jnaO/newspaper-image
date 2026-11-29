'use client'

import { NewspaperImage } from 'newspaper-image'
import {
  clamp01,
  DEFAULT_SETTINGS,
  type PrintSettings,
  totalMs
} from 'newspaper-image/core'
import {
  type CSSProperties,
  type DragEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'

import { PRESETS } from '../presets'
import { COPY_FAILED, copyText } from './clipboard'
import { applyPreset } from './controls'
import { Export } from './Export'
import { type ExportFormat, exportJson } from './exportCode'
import { isImageFile, localImageUrl } from './images'
import { LeadCaption } from './LeadCaption'
import { Panel } from './Panel'
import {
  isLocal,
  LOCAL_ALT,
  Photos,
  SAMPLES,
  sampleSrc,
  type Which
} from './Photos'
import { themeVariables } from './pageColours'
import { keyAction, revealAt } from './playback'
import { PrintContext } from './printContext'
import { readStored, STORE_KEY } from './stored'
import styles from './tool.module.css'

const CANT_SHOW =
  "That file can't be shown as a photo. Try a JPEG, PNG or WebP."
const DROP_HINT =
  'Drop a photo here or choose one. Your photos stay on this device.'

const WEBGL_MESSAGE =
  "This browser can't show the print. Try another browser, or turn on hardware acceleration in its settings."

function hasWebGl2() {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2')
  if (!gl) return false
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return true
}

// Matches tool.module.css's two-page spread, where each page scrolls
// on its own.
const SPREAD = '(min-width: 150rem)'

function useSpread() {
  const [spread, setSpread] = useState(false)
  useEffect(() => {
    const query = matchMedia(SPREAD)
    const sync = () => setSpread(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return spread
}

export function SettingsTool({
  bar,
  masthead,
  folio,
  usage,
  children
}: {
  bar?: ReactNode
  masthead?: ReactNode
  folio?: ReactNode
  usage?: Record<ExportFormat, ReactNode>
  children?: ReactNode
}) {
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

  const [photo, setPhoto] = useState('forest')
  const [from, setFrom] = useState('bg')
  const [notice, setNotice] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const held = useRef({ photo: 'forest', from: 'bg' })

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
      setCopied(null)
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

  useEffect(() => {
    const urls = held.current
    return () => {
      for (const choice of [urls.photo, urls.from])
        if (isLocal(choice)) URL.revokeObjectURL(choice)
    }
  }, [])

  const choose = (which: Which, choice: string) => {
    const previous = held.current[which]
    if (isLocal(previous) && previous !== choice)
      URL.revokeObjectURL(previous)
    held.current[which] = choice
    ;(which === 'photo' ? setPhoto : setFrom)(choice)
    setNotice(null)
    setCopied(null)
    setPrintIn(false)
  }

  const chooseFile = async (which: Which, file: File) => {
    try {
      choose(which, await localImageUrl(file))
    } catch {
      setNotice(CANT_SHOW)
    }
  }

  const onDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setDragging(true)
  }
  const onDragLeave = (e: DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node))
      setDragging(false)
  }
  const onDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (!file) return
    if (isImageFile(file)) chooseFile('photo', file)
    else setNotice(CANT_SHOW)
  }

  const update = (next: PrintSettings) => {
    settingsRef.current = next
    setSettings(next)
    setCopied(null)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next))
    } catch {}
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const action = keyAction(
        e.key,
        (e.target as HTMLElement | null)?.tagName ?? null,
        e.shiftKey
      )
      if (action === 'hide') setPanelHidden((h) => !h)
      if (action === 'replay') {
        e.preventDefault()
        play(1)
      }
      if (action === 'leave') {
        e.preventDefault()
        play(-1)
      }
      if (action === 'scrub') setScrub((on) => !on)
    }
    window.addEventListener('keydown', onKey)
    return () =>
      window.removeEventListener('keydown', onKey)
  }, [play])

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!scrub) return
    stop()
    const box = e.currentTarget.getBoundingClientRect()
    setReveal(clamp01((e.clientX - box.left) / box.width))
  }

  const spread = useSpread()
  const colours = themeVariables(settings)
  const light = colours['--light-paper']
  const dark = colours['--dark-paper']
  useEffect(() => {
    const root = document.documentElement.style
    const previous = [
      root.backgroundColor,
      root.colorScheme
    ]
    root.colorScheme = 'light dark'
    // An engine without light-dark() ignores the second assignment.
    root.backgroundColor = light
    root.backgroundColor = `light-dark(${light}, ${dark})`
    return () => {
      ;[root.backgroundColor, root.colorScheme] = previous
    }
  }, [light, dark])

  const src = sampleSrc(photo) ?? ''
  const fromSrc = sampleSrc(from)
  const alt = isLocal(photo)
    ? LOCAL_ALT
    : (SAMPLES.find((s) => s.id === photo)?.alt ?? '')
  const total = totalMs(settings)
  const readout =
    copied ??
    `t = ${Math.round(reveal * total)} / ${Math.round(total)} ms`

  return (
    <div
      className={styles.paper}
      style={colours as CSSProperties}
    >
      <PrintContext value={settings}>
        {bar}
        {/* biome-ignore lint/a11y/useSemanticElements: a <section> here breaks check-tool.cjs, which takes the preview as the first `main section` */}
        <div
          className={styles.front}
          role="region"
          aria-label="Front page"
          tabIndex={spread ? 0 : undefined}
        >
          {masthead}
          <div className={styles.pageBody}>
            <div
              className={`${styles.band} ${panelHidden ? styles.bandWide : ''}`}
            >
              <figure className={styles.lead}>
                {/* biome-ignore lint/a11y/noStaticElementInteractions: a drop target for image files */}
                <section
                  className={styles.preview}
                  onPointerMove={onPointerMove}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                >
                  <NewspaperImage
                    key={`${src}|${fromSrc}|${printKey}`}
                    className={styles.print}
                    src={src}
                    fromSrc={fromSrc}
                    alt={alt}
                    onError={() => setNotice(CANT_SHOW)}
                    position={[0, 0.5]}
                    settings={settings}
                    reveal={reveal}
                    fade={fade}
                    printIn={printIn}
                  />
                  {dragging ? (
                    <p className={styles.drop}>
                      {DROP_HINT}
                    </p>
                  ) : null}
                  {notice ? (
                    <p
                      role="status"
                      className={styles.notice}
                    >
                      {notice}
                    </p>
                  ) : null}
                  {webgl ? null : (
                    <p
                      role="alert"
                      className={styles.alert}
                    >
                      {WEBGL_MESSAGE}
                    </p>
                  )}
                </section>
                <LeadCaption
                  credit={!isLocal(photo)}
                  place={
                    SAMPLES.find((s) => s.id === photo)
                      ?.caption
                  }
                />
              </figure>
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
                onSpeed={(v) => {
                  setCopied(null)
                  setSpeed(v)
                }}
                fade={fade}
                onFade={(v) => {
                  setCopied(null)
                  setFade(v)
                }}
                scrub={scrub}
                readout={readout}
                onReveal={() => play(1)}
                onLeave={() => play(-1)}
                onScrub={() => {
                  setCopied(null)
                  setScrub((on) => !on)
                }}
                onCopy={async () =>
                  setCopied(
                    (await copyText(exportJson(settings)))
                      ? 'Settings copied'
                      : COPY_FAILED
                  )
                }
                onPrintIn={() => {
                  setCopied(null)
                  setPrintIn(true)
                  setPrintKey((k) => k + 1)
                }}
              >
                <Photos
                  photo={photo}
                  from={from}
                  onChoose={choose}
                  onFile={chooseFile}
                />
              </Panel>
            </div>
            <Export settings={settings} usage={usage} />
          </div>
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a <section> here breaks check-tool.cjs, which takes the preview as the first `main section` */}
        <div
          className={styles.back}
          role="region"
          aria-label="Second page"
          tabIndex={spread ? 0 : undefined}
        >
          {folio}
          <div className={styles.pageBody}>{children}</div>
        </div>
      </PrintContext>
    </div>
  )
}
