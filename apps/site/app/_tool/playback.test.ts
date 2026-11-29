import { describe, expect, it } from 'vitest'

import { keyAction, revealAt } from './playback'

describe('revealAt forward', () => {
  it('starts at 0', () => {
    expect(revealAt(0, 1000, 1)).toEqual({
      reveal: 0,
      done: false
    })
  })

  it('is at the fraction of the duration', () => {
    expect(revealAt(250, 1000, 1)).toEqual({
      reveal: 0.25,
      done: false
    })
  })

  it('finishes at the duration', () => {
    expect(revealAt(1000, 1000, 1)).toEqual({
      reveal: 1,
      done: true
    })
  })

  it('stays at 1 past the end', () => {
    expect(revealAt(5000, 1000, 1)).toEqual({
      reveal: 1,
      done: true
    })
  })

  it('clamps a negative elapsed time to 0', () => {
    expect(revealAt(-10, 1000, 1)).toEqual({
      reveal: 0,
      done: false
    })
  })
})

describe('revealAt backward', () => {
  it('starts at 1', () => {
    expect(revealAt(0, 1000, -1)).toEqual({
      reveal: 1,
      done: false
    })
  })

  it('is at the remaining fraction', () => {
    expect(revealAt(250, 1000, -1)).toEqual({
      reveal: 0.75,
      done: false
    })
  })

  it('finishes at 0', () => {
    expect(revealAt(1000, 1000, -1)).toEqual({
      reveal: 0,
      done: true
    })
  })

  it('stays at 0 past the end', () => {
    expect(revealAt(9000, 1000, -1)).toEqual({
      reveal: 0,
      done: true
    })
  })
})

describe('revealAt with a slowed duration', () => {
  it('runs over the whole slowed duration (speed 8)', () => {
    const duration = 830 * 8
    expect(revealAt(duration / 2, duration, 1).reveal).toBe(
      0.5
    )
    expect(revealAt(duration - 1, duration, 1).done).toBe(
      false
    )
    expect(revealAt(duration, duration, 1).done).toBe(true)
  })

  it('finishes at once with a zero duration', () => {
    expect(revealAt(0, 0, 1)).toEqual({
      reveal: 1,
      done: true
    })
    expect(revealAt(0, 0, -1)).toEqual({
      reveal: 0,
      done: true
    })
  })
})

describe('keyAction', () => {
  it('maps H, Space and S, in either case', () => {
    expect(keyAction('h', 'DIV')).toBe('hide')
    expect(keyAction('H', 'DIV')).toBe('hide')
    expect(keyAction(' ', 'DIV')).toBe('replay')
    expect(keyAction('s', 'DIV')).toBe('scrub')
    expect(keyAction('S', 'DIV')).toBe('scrub')
  })

  it('maps Shift+Space to the leave', () => {
    expect(keyAction(' ', 'DIV', true)).toBe('leave')
    expect(keyAction(' ', 'DIV', false)).toBe('replay')
  })

  it('keeps H and S with Shift held', () => {
    expect(keyAction('H', 'DIV', true)).toBe('hide')
    expect(keyAction('S', 'DIV', true)).toBe('scrub')
  })

  it('ignores other keys', () => {
    expect(keyAction('x', 'DIV')).toBeNull()
    expect(keyAction('Enter', 'DIV')).toBeNull()
  })

  it('ignores keys typed in an input, select or textarea', () => {
    for (const tag of ['INPUT', 'SELECT', 'TEXTAREA']) {
      expect(keyAction('h', tag)).toBeNull()
      expect(keyAction(' ', tag)).toBeNull()
      expect(keyAction(' ', tag, true)).toBeNull()
      expect(keyAction('s', tag)).toBeNull()
    }
  })

  it('leaves Space on a button to the button', () => {
    expect(keyAction(' ', 'BUTTON')).toBeNull()
    expect(keyAction(' ', 'BUTTON', true)).toBeNull()
    expect(keyAction('h', 'BUTTON')).toBe('hide')
  })

  it('handles no target', () => {
    expect(keyAction('h', null)).toBe('hide')
  })
})
