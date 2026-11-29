import {
  Instrument_Serif,
  Libre_Caslon_Text,
  Libre_Franklin,
  Newsreader,
  Noto_Serif_Display,
  Roboto_Serif
} from 'next/font/google'

import styles from './tool.module.css'

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-newsreader',
  display: 'swap'
})

const notoSerifDisplay = Noto_Serif_Display({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-noto-serif-display',
  display: 'swap'
})

const libreFranklin = Libre_Franklin({
  subsets: ['latin'],
  variable: '--font-libre-franklin',
  display: 'swap'
})

// Pairings (b) and (c) for the ?fonts trial (#67), removed before merge.
const robotoSerif = Roboto_Serif({
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
  variable: '--font-roboto-serif',
  display: 'swap',
  preload: false
})

const libreCaslonText = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-libre-caslon-text',
  display: 'swap',
  preload: false
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
  preload: false
})

// The class for <main>: each family's variable plus the pairing's
// mapping onto --font-serif, --font-condensed and --font-sans
// (tool.module.css .pairingA).
export const PAIRING = [
  newsreader.variable,
  notoSerifDisplay.variable,
  libreFranklin.variable,
  robotoSerif.variable,
  libreCaslonText.variable,
  instrumentSerif.variable,
  styles.pairingA
].join(' ')
