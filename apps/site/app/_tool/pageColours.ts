import {
  DEFAULT_SETTINGS,
  hexToRgb,
  type PrintSettings
} from 'newspaper-image/core'

const READABLE = 4.5
const DIM = 0.3
const RULE = 0.8
const TRACK = 0.18
const CODE_TINT = 0.07
const HUE_TO_INK = [0.35, 0.5, 0.65, 0.8, 1]
// The dark theme's tuning. DARK_LIFT: how far the paper moves towards
// the text (0 to 1). DARK_DESATURATE: how far the text moves towards a
// grey of its own luminance (0 to 1). DARK_CONTRAST: the text's
// highest contrast on the paper, at least READABLE.
const DARK_LIFT = 0.05
const DARK_DESATURATE = 0.3
const DARK_CONTRAST = 10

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
  '--track': string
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
export const mix = (a: string, b: string, t: number) => {
  const [ca, cb] = [hexToRgb(a), hexToRgb(b)]
  return `#${ca
    .map((c, i) =>
      Math.round((c + (cb[i] - c) * t) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}

// The sRGB grey whose luminance equals hex's.
const grey = (hex: string) => {
  const l = luminance(hex)
  const c =
    l <= 0.0031308
      ? l * 12.92
      : 1.055 * l ** (1 / 2.4) - 0.055
  return mix('#000000', '#ffffff', c)
}

// The lighter of DEFAULT_SETTINGS.ink and .paper.
const lighterDefault = () =>
  [DEFAULT_SETTINGS.ink, DEFAULT_SETTINGS.paper].sort(
    (a, b) => luminance(b) - luminance(a)
  )[0]

// The dark theme's paper and text: the lower-luminance of the
// settings' paper and ink is the paper, the other the text, or
// lighterDefault() when the other reads under 4.5:1 on the paper. Each
// softening step applies only while the text stays at 4.5:1 or better
// on the paper.
export function darkSource(
  settings: Pick<PrintSettings, 'ink' | 'paper'>
): Pick<PrintSettings, 'ink' | 'paper'> {
  const [dark, lighter] = (
    luminance(settings.paper) <= luminance(settings.ink)
      ? [settings.paper, settings.ink]
      : [settings.ink, settings.paper]
  ).map((c) => c.toLowerCase())
  const raw =
    contrast(lighter, dark) >= READABLE
      ? lighter
      : lighterDefault()
  const lifted = mix(dark, raw, DARK_LIFT)
  const paper =
    contrast(raw, lifted) >= READABLE ? lifted : dark
  const step = (text: string, next: string) =>
    contrast(next, paper) >= READABLE ? next : text
  const greyer = step(
    raw,
    mix(raw, grey(raw), DARK_DESATURATE)
  )
  // The text moved towards the paper in 1% steps until its contrast
  // is DARK_CONTRAST or lower.
  const softer =
    Array.from({ length: 101 }, (_, i) =>
      mix(greyer, paper, i / 100)
    ).find((c) => contrast(c, paper) <= DARK_CONTRAST) ??
    greyer
  return { paper, ink: step(greyer, softer) }
}

// The page's paper and ink CSS variables for the panel's settings.
// paperOpacity is not read.
// fallback, when given, is the ink whenever settings.ink reads under
// 4.5:1 on the paper.
export function pageColours(
  settings: Pick<PrintSettings, 'ink' | 'paper'>,
  fallback?: string
): PageColours {
  const paper = settings.paper.toLowerCase()
  const ink =
    contrast(settings.ink, paper) >= READABLE
      ? settings.ink.toLowerCase()
      : (fallback ??
        [DEFAULT_SETTINGS.ink, DEFAULT_SETTINGS.paper].sort(
          (a, b) => contrast(b, paper) - contrast(a, paper)
        )[0])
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
    '--track': mix(paper, ink, TRACK),
    '--code-bg': codeBg,
    '--code-tag': token(PLATES['--code-tag']),
    '--code-attr': token(PLATES['--code-attr']),
    '--code-string': token(PLATES['--code-string'])
  }
}

// The dark theme's page variables: pageColours(darkSource(settings)),
// with the lighter of DEFAULT_SETTINGS.ink and .paper as the fallback
// ink.
export function darkColours(
  settings: Pick<PrintSettings, 'ink' | 'paper'>
): PageColours {
  return pageColours(darkSource(settings), lighterDefault())
}

// Every page variable as --light-<name> (pageColours) and
// --dark-<name> (darkColours). tool.module.css's .paper maps them onto
// the page variables.
export function themeVariables(
  settings: Pick<PrintSettings, 'ink' | 'paper'>
): Record<string, string> {
  const pairs = [
    ['light', pageColours(settings)],
    ['dark', darkColours(settings)]
  ] as const
  return Object.fromEntries(
    pairs.flatMap(([theme, colours]) =>
      Object.entries(colours).map(([k, v]) => [
        `--${theme}-${k.slice(2)}`,
        v
      ])
    )
  )
}
