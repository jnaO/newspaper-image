import {
  DEFAULT_SETTINGS,
  hexToRgb,
  type PrintSettings
} from 'newspaper-image/core'

const READABLE = 4.5
const DIM = 0.3
const RULE = 0.8
const CODE_TINT = 0.07
const HUE_TO_INK = [0.35, 0.5, 0.65, 0.8, 1]

// The CMYK plate inks of the print: printShader.ts, mode 1.
const PLATES = {
  '--code-tag': '#eb148c',
  '--code-attr': '#00a8ed',
  '--code-string': '#ffed0d'
} as const

export interface PageColours {
  '--paper': string
  '--ink': string
  '--ink-dim': string
  '--rule': string
  '--code-bg': string
  '--code-tag': string
  '--code-attr': string
  '--code-string': string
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
  const tint = mix(paper, ink, CODE_TINT)
  const codeBg =
    contrast(ink, tint) >= READABLE ? tint : paper
  // A plate ink moved towards the ink in steps until it reads on the
  // code background; the last step is the ink itself.
  const token = (plate: string) =>
    HUE_TO_INK.map((t) => mix(plate, ink, t)).find(
      (c) => contrast(c, codeBg) >= READABLE
    ) ?? ink
  return {
    '--paper': paper,
    '--ink': ink,
    '--ink-dim':
      contrast(dim, paper) >= READABLE ? dim : ink,
    '--rule': mix(ink, paper, RULE),
    '--code-bg': codeBg,
    '--code-tag': token(PLATES['--code-tag']),
    '--code-attr': token(PLATES['--code-attr']),
    '--code-string': token(PLATES['--code-string'])
  }
}
