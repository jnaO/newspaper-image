// The reveal of a run `elapsed` ms in: 0 → 1 forward (direction 1),
// 1 → 0 backward (direction -1), done once `durationMs` has passed.
export function revealAt(
  elapsed: number,
  durationMs: number,
  direction: 1 | -1
): { reveal: number; done: boolean } {
  const progress =
    durationMs > 0
      ? Math.min(Math.max(elapsed / durationMs, 0), 1)
      : 1
  return {
    reveal: direction > 0 ? progress : 1 - progress,
    done: progress >= 1
  }
}

export type KeyAction =
  | 'hide'
  | 'replay'
  | 'leave'
  | 'scrub'

const TYPING = ['INPUT', 'SELECT', 'TEXTAREA']

// The shortcut a key press triggers; null while typing in a field,
// and for Space on a button, which presses it. Shift+Space is the leave.
export function keyAction(
  key: string,
  targetTag: string | null,
  shift = false
): KeyAction | null {
  if (targetTag && TYPING.includes(targetTag)) return null
  if (key === 'h' || key === 'H') return 'hide'
  if (key === ' ')
    return targetTag === 'BUTTON'
      ? null
      : shift
        ? 'leave'
        : 'replay'
  if (key === 's' || key === 'S') return 'scrub'
  return null
}
