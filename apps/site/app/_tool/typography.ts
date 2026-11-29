import {
  Instrument_Serif,
  Libre_Caslon_Text,
  Libre_Franklin
} from 'next/font/google'

import styles from './tool.module.css'

const libreCaslonText = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-libre-caslon-text',
  display: 'swap'
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap'
})

const libreFranklin = Libre_Franklin({
  subsets: ['latin'],
  variable: '--font-libre-franklin',
  display: 'swap'
})

// The class for <main>: each family's variable plus the pairing's
// mapping onto --font-serif, --font-condensed, --font-sans and
// --code-size (tool.module.css .pairingC).
export const PAIRING = [
  libreCaslonText.variable,
  instrumentSerif.variable,
  libreFranklin.variable,
  styles.pairingC
].join(' ')
