import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import { readStored, STORE_KEY } from './stored'

const read = (value: unknown) =>
  readStored(JSON.stringify(value))

describe('readStored', () => {
  it('uses the storage key', () => {
    expect(STORE_KEY).toBe('newspaper-image-settings')
  })

  it('returns the defaults for null, empty and bad JSON', () => {
    expect(readStored(null)).toEqual(DEFAULT_SETTINGS)
    expect(readStored('')).toEqual(DEFAULT_SETTINGS)
    expect(readStored('{nope')).toEqual(DEFAULT_SETTINGS)
  })

  it('returns the defaults for JSON that is not an object', () => {
    expect(read(5)).toEqual(DEFAULT_SETTINGS)
    expect(read(null)).toEqual(DEFAULT_SETTINGS)
    expect(read([1, 2])).toEqual(DEFAULT_SETTINGS)
  })

  it('keeps stored values of the right kind over the defaults', () => {
    const got = read({
      cell: 5,
      ink: '#abcdef',
      mode: 2,
      settle: 1,
      fadeStyle: 3
    })
    expect(got).toEqual({
      ...DEFAULT_SETTINGS,
      cell: 5,
      ink: '#abcdef',
      mode: 2,
      settle: 1,
      fadeStyle: 3
    })
  })

  it('drops unknown keys', () => {
    const got = read({ speed: 4, photo: 'x', cell: 5 })
    expect(Object.keys(got).sort()).toEqual(
      Object.keys(DEFAULT_SETTINGS).sort()
    )
    expect(got.cell).toBe(5)
  })

  it('drops values of the wrong kind', () => {
    const got = read({
      cell: '5',
      angle: null,
      ink: 5,
      grain: [0.5]
    })
    expect(got).toEqual(DEFAULT_SETTINGS)
  })

  it('drops numbers outside the control range', () => {
    expect(read({ cell: 99 })).toEqual(DEFAULT_SETTINGS)
    expect(read({ lo: -1 })).toEqual(DEFAULT_SETTINGS)
  })

  it('accepts only the allowed whole numbers', () => {
    expect(
      read({ mode: 3, settle: 2, fadeStyle: 4 })
    ).toEqual(DEFAULT_SETTINGS)
    expect(
      read({ mode: 1.5, settle: 0.5, fadeStyle: -1 })
    ).toEqual(DEFAULT_SETTINGS)
    expect(read({ mode: '1' })).toEqual(DEFAULT_SETTINGS)
  })

  it('accepts only #rrggbb colours', () => {
    expect(read({ ink: 'red', paper: '#fff' })).toEqual(
      DEFAULT_SETTINGS
    )
    expect(read({ ink: '#12345g' })).toEqual(
      DEFAULT_SETTINGS
    )
    expect(read({ ink: ' #123456' })).toEqual(
      DEFAULT_SETTINGS
    )
    expect(read({ paper: '#ABCDEF' }).paper).toBe('#ABCDEF')
  })

  it('keeps the valid keys when others are bad', () => {
    const got = read({ cell: 99, angle: 30 })
    expect(got.cell).toBe(DEFAULT_SETTINGS.cell)
    expect(got.angle).toBe(30)
  })
})
