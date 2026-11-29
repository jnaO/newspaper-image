'use client'

import { useEffect } from 'react'

import { trialPairing } from './trialPairing'

// Sets data-fonts on <main> from ?fonts=b|c; tool.module.css
// .root[data-fonts] selects .pairingB or .pairingC.
export function FontsTrial() {
  useEffect(() => {
    const pairing = trialPairing(location.search)
    const main = document.querySelector('main')
    if (pairing && main) main.dataset.fonts = pairing
  }, [])
  return null
}
