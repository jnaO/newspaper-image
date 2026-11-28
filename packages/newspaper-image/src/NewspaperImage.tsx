import type {
  CSSProperties,
  ImgHTMLAttributes,
  Ref
} from 'react'

import type { Fit } from './core/geometry.js'
import type {
  PrintSettings,
  SettingsInput
} from './core/settings.js'
import { placementStyle, splitSettings } from './props.js'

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

// An <img> with the newspaper print over it on a canvas. The <img>
// carries the alt text, the server render and every image
// attribute; it shows wherever the print cannot.
export function NewspaperImage(props: NewspaperImageProps) {
  const {
    src,
    alt,
    fromSrc: _fromSrc,
    settings: _settings,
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
  const [_overrides, image] = splitSettings(rest)

  return (
    <span
      className={className}
      style={{ ...ROOT, ...style }}
    >
      <img
        {...image}
        ref={ref}
        src={src}
        alt={alt}
        style={{ ...IMG, ...placementStyle(fit, position) }}
      />
      <canvas aria-hidden style={CANVAS} />
    </span>
  )
}
