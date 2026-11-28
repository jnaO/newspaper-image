import {
  type CSSProperties,
  type ImgHTMLAttributes,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import { totalMs } from './core/clock.js'
import type { Fit, Placement } from './core/geometry.js'
import type { PrintView } from './core/printer.js'
import {
  type PrintSettings,
  resolveSettings,
  type SettingsInput
} from './core/settings.js'
import { createSharedPrinter } from './core/sharedPrinter.js'
import {
  placementStyle,
  settingsKey,
  splitSettings
} from './props.js'

type ImageAttributes = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'alt' | 'children' | keyof PrintSettings
>

export type NewspaperImageProps = ImageAttributes &
  Partial<PrintSettings> & {
    src: string
    alt: string
    // The image the reveal starts from. Default `src`.
    fromSrc?: string
    // Settings as the settings tool exports them; each PrintSettings
    // prop overrides its key.
    settings?: SettingsInput
    // Default 'cover'; applies to both sides.
    fit?: Fit
    // 0–1 per axis, as CSS object-position percentages. Default
    // [0.5, 0.5].
    position?: [number, number]
    // 0 "from" → 1 "to". Default 1.
    reveal?: number
    // 0 printed → 1 clean photo. Default 0.
    fade?: number
    // Blank paper dissolving into the print on the first print.
    printIn?: boolean
    // Default 600.
    printInMs?: number
    // With printIn: no print-in when the reader asks for reduced
    // motion.
    respectReducedMotion?: boolean
    ref?: Ref<HTMLImageElement>
  }

const ROOT: CSSProperties = {
  position: 'relative',
  display: 'inline-block'
}

const IMG: CSSProperties = {
  display: 'block',
  width: '100%',
  height: '100%'
}

const CANVAS: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none'
}

// The calls the mounted print takes from later renders.
interface Print {
  settings(settings: PrintSettings): void
  place(): void
}

const warnUnprintable = (src: string) =>
  console.warn(
    `newspaper-image: ${src} could not be printed, so the plain image shows. An image from another origin needs the crossOrigin attribute and a CORS header from its server.`
  )

// An <img> with the newspaper print over it on a canvas. The <img>
// carries the alt text, the server render and every image
// attribute; it shows wherever the print cannot.
export function NewspaperImage(props: NewspaperImageProps) {
  const {
    src,
    alt,
    fromSrc: _fromSrc,
    settings: settingsProp,
    fit = 'cover',
    position = [0.5, 0.5],
    reveal: _reveal,
    fade: _fade,
    printIn: _printIn,
    printInMs: _printInMs,
    respectReducedMotion: _respectReducedMotion,
    className,
    style,
    ref,
    ...rest
  } = props
  const [overrides, image] = splitSettings(rest)
  const resolved = resolveSettings(settingsProp, overrides)
  const key = settingsKey(resolved)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new object with the same values keeps the previous one
  const settings = useMemo(() => resolved, [key])
  const [x, y] = position

  const [printable, setPrintable] = useState(true)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ src, settings, fit, x, y })
  latest.current = { src, settings, fit, x, y }
  const print = useRef<Print | null>(null)

  const setImg = useCallback(
    (node: HTMLImageElement | null) => {
      imgRef.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    let view: PrintView | null = null
    let attached = false
    let stopped = false

    const draw = () => {
      if (!view || !attached) return
      printer?.draw(view, {
        time: totalMs(latest.current.settings),
        fade: 0,
        press: 1
      })
    }
    const printer = createSharedPrinter(canvas, {
      settings: latest.current.settings,
      onRestore: () => draw()
    })
    if (!printer) {
      setPrintable(false)
      return
    }
    let applied = latest.current.settings

    let placed = ''
    const placement = (): Placement => {
      const { fit, x, y } = latest.current
      placed = [fit, x, y].join()
      return { fit, position: [x, y] }
    }
    const stop = () => {
      if (stopped) return
      stopped = true
      observer.disconnect()
      img.removeEventListener('load', onLoad)
      img.removeEventListener('error', fail)
      printer.dispose()
      print.current = null
    }
    const fail = () => {
      stop()
      setPrintable(false)
    }
    // False, with the print stopped, when the upload throws.
    const setTo = () => {
      try {
        printer.setTo(img, placement())
        return true
      } catch {
        warnUnprintable(latest.current.src)
        fail()
        return false
      }
    }
    const onLoad = () => {
      if (!setTo()) return
      if (!attached) {
        attached = true
        printer.setFrom(img, placement())
      }
      draw()
    }
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width: W, height: H } = entry.contentRect
      const dpr = window.devicePixelRatio || 1
      const width = Math.round(W * dpr)
      const height = Math.round(H * dpr)
      if (!width || !height) {
        view = null
        return
      }
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      view = { W, H, origin: [0, 0], dpr }
      draw()
    })

    img.addEventListener('load', onLoad)
    img.addEventListener('error', fail)
    observer.observe(canvas)
    print.current = {
      settings(next) {
        if (next === applied) return
        applied = next
        printer.setSettings(next)
        draw()
      },
      place() {
        const { fit, x, y } = latest.current
        if (!attached || placed === [fit, x, y].join())
          return
        if (!setTo()) return
        printer.setFrom(img, placement())
        draw()
      }
    }
    if (img.complete) {
      if (img.naturalWidth > 0) onLoad()
      else fail()
    }
    return stop
  }, [])

  useEffect(() => {
    print.current?.settings(settings)
  }, [settings])

  // biome-ignore lint/correctness/useExhaustiveDependencies: fit and position are read through `latest`
  useEffect(() => {
    print.current?.place()
  }, [fit, x, y])

  return (
    <span
      className={className}
      style={{ ...ROOT, ...style }}
    >
      <img
        {...image}
        ref={setImg}
        src={src}
        alt={alt}
        style={{ ...IMG, ...placementStyle(fit, [x, y]) }}
      />
      {printable && (
        <canvas
          ref={canvasRef}
          aria-hidden
          style={CANVAS}
        />
      )}
    </span>
  )
}
