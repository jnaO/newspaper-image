import {
  DEFAULT_SETTINGS,
  hexToRgb,
  type PrintSettings
} from 'newspaper-image/core'

const READABLE = 4.5
const DIM = 0.3
const RULE = 0.8

export interface PageColours {
  '--paper': string
  '--ink': string
  '--ink-dim': string
  '--rule': string
}

const linear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4

// WCAG 2 relative luminance.
const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// WCAG 2 contrast ratio, 1 to 21.
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x
  )
  return (hi + 0.05) / (lo + 0.05)
}

// a moved towards b by t (0 to 1) in sRGB, as #rrggbb.
const mix = (a: string, b: string, t: number) => {
  const [ca, cb] = [hexToRgb(a), hexToRgb(b)]
  return `#${ca
    .map((c, i) =>
      Math.round((c + (cb[i] - c) * t) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}

// The page's paper and ink CSS variables for the panel's settings.
// paperOpacity is not read.
export function pageColours(
  settings: Pick<PrintSettings, 'ink' | 'paper'>
): PageColours {
  const paper = settings.paper.toLowerCase()
  const ink =
    contrast(settings.ink, paper) >= READABLE
      ? settings.ink.toLowerCase()
      : [DEFAULT_SETTINGS.ink, DEFAULT_SETTINGS.paper].sort(
          (a, b) => contrast(b, paper) - contrast(a, paper)
        )[0]
  const dim = mix(ink, paper, DIM)
  return {
    '--paper': paper,
    '--ink': ink,
    '--ink-dim':
      contrast(dim, paper) >= READABLE ? dim : ink,
    '--rule': mix(ink, paper, RULE)
  }
}
