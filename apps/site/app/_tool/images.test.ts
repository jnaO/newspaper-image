import { describe, expect, it } from 'vitest'

import { fitWithin, isImageFile } from './images'

describe('fitWithin', () => {
  it('scales a landscape image to max on the width', () => {
    expect(fitWithin(6000, 4000, 4096)).toEqual({
      width: 4096,
      height: 2731
    })
  })

  it('scales a portrait image to max on the height', () => {
    expect(fitWithin(4000, 6000, 4096)).toEqual({
      width: 2731,
      height: 4096
    })
  })

  it('scales a square image to max on both sides', () => {
    expect(fitWithin(8192, 8192, 4096)).toEqual({
      width: 4096,
      height: 4096
    })
  })

  it('returns null for an image exactly max on its long edge', () => {
    expect(fitWithin(4096, 3000, 4096)).toBeNull()
    expect(fitWithin(3000, 4096, 4096)).toBeNull()
  })

  it('returns null for an image below max', () => {
    expect(fitWithin(800, 600, 4096)).toBeNull()
  })

  it('rounds to whole pixels', () => {
    const size = fitWithin(5001, 3333, 4096)
    expect(size).toEqual({ width: 4096, height: 2730 })
  })

  it('never returns a zero side', () => {
    expect(fitWithin(100000, 10, 4096)).toEqual({
      width: 4096,
      height: 1
    })
  })
})

describe('isImageFile', () => {
  it('accepts a type starting with image/', () => {
    expect(isImageFile({ type: 'image/png' })).toBe(true)
    expect(isImageFile({ type: 'image/webp' })).toBe(true)
  })

  it('rejects other types and an empty type', () => {
    expect(isImageFile({ type: 'text/plain' })).toBe(false)
    expect(isImageFile({ type: '' })).toBe(false)
    expect(
      isImageFile({ type: 'application/image/x' })
    ).toBe(false)
  })
})
