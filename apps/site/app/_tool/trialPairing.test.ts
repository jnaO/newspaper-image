import { describe, expect, it } from 'vitest'

import { trialPairing } from './trialPairing'

describe('trialPairing', () => {
  it('reads b and c from ?fonts', () => {
    expect(trialPairing('?fonts=b')).toBe('b')
    expect(trialPairing('?x=1&fonts=c')).toBe('c')
  })

  it('is null without ?fonts or for any other value', () => {
    expect(trialPairing('')).toBeNull()
    expect(trialPairing('?fonts=a')).toBeNull()
    expect(trialPairing('?fonts=B')).toBeNull()
    expect(trialPairing('?fonts=bc')).toBeNull()
  })
})
