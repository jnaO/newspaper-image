import {
  Libre_Franklin,
  Newsreader,
  Noto_Serif_Display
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

// The class for <main>: each family's variable plus the pairing's
// mapping onto --font-serif, --font-condensed and --font-sans
// (tool.module.css .pairingA).
export const PAIRING = [
  newsreader.variable,
  notoSerifDisplay.variable,
  libreFranklin.variable,
  styles.pairingA
].join(' ')
