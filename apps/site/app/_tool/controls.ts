import type { PrintSettings } from 'newspaper-image/core'

type Key = keyof PrintSettings

// `modes` lists the PrintSettings modes a control applies to; absent means all.
export type Control = {
  key: Key
  label: string
  modes?: number[]
} & (
  | {
      kind: 'select'
      options: { label: string; value: number }[]
    }
  | { kind: 'color' }
  | {
      kind: 'range'
      min: number
      max: number
      step: number
    }
  | { kind: 'check' }
)

export interface Group {
  heading: string
  controls: Control[]
}

const range = (
  key: Key,
  label: string,
  min: number,
  max: number,
  step: number
): Control => ({
  key,
  label,
  kind: 'range',
  min,
  max,
  step
})

export const CONTROLS: Group[] = [
  {
    heading: 'Look',
    controls: [
      {
        key: 'mode',
        label: 'Mode',
        kind: 'select',
        options: [
          { label: 'One ink on paper', value: 0 },
          { label: 'CMYK (4 plates)', value: 1 },
          { label: 'Light dots', value: 2 }
        ]
      },
      { key: 'ink', label: 'Ink', kind: 'color' },
      { key: 'paper', label: 'Paper', kind: 'color' },
      range('paperOpacity', 'Paper opacity', 0, 1, 0.01)
    ]
  },
  {
    heading: 'Screen',
    controls: [
      range('cell', 'Screen px', 2, 10, 0.1),
      {
        ...range('angle', 'Angle °', 0, 90, 1),
        modes: [0, 1]
      },
      range('soft', 'Tone blur', 0, 4, 0.1)
    ]
  },
  {
    heading: 'Tone',
    controls: [
      range('lo', 'Black point', 0, 0.5, 0.01),
      range('hi', 'White point', 0.5, 1, 0.01),
      range('gamma', 'Gamma', 0.4, 2.5, 0.01),
      range('gain', 'Dot gain', 0, 0.5, 0.01)
    ]
  },
  {
    heading: 'Wear',
    controls: [
      range('rough', 'Rough edges', 0, 1, 0.01),
      range('roughScale', 'Rough scale', 0.4, 3, 0.05),
      range('grain', 'Paper grain', 0, 1, 0.01),
      range('mottle', 'Ink mottle', 0, 1, 0.01),
      range('specks', 'Dust specks', 0, 1, 0.01),
      range('misreg', 'Misregister px', 0, 3, 0.05)
    ]
  },
  {
    heading: 'Reveal',
    controls: [
      {
        key: 'settle',
        label: 'Merge to photo',
        kind: 'check'
      },
      range('sweepMs', 'Sweep ms', 100, 2000, 10),
      range('printMs', 'Print ms', 40, 1500, 10),
      range('mergeMs', 'Merge ms', 40, 1500, 10)
    ]
  },
  {
    heading: 'Fade',
    controls: [
      {
        key: 'fadeStyle',
        label: 'Style',
        kind: 'select',
        options: [
          { label: 'Dissolve through screen', value: 0 },
          { label: 'Crossfade', value: 1 },
          { label: 'Refine (screen gets finer)', value: 2 },
          { label: 'Off', value: 3 }
        ]
      }
    ]
  }
]

export const shownIn = (control: Control, mode: number) =>
  control.modes?.includes(mode) ?? true

export const allControls = (): Control[] =>
  CONTROLS.flatMap((g) => g.controls)

const HEX = /^#[0-9a-fA-F]{6}$/

// True when `value` is one the control can hold.
export function inRange(
  control: Control,
  value: unknown
): boolean {
  switch (control.kind) {
    case 'color':
      return typeof value === 'string' && HEX.test(value)
    case 'check':
      return value === 0 || value === 1
    case 'select':
      return control.options.some((o) => o.value === value)
    case 'range':
      return (
        typeof value === 'number' &&
        value >= control.min &&
        value <= control.max
      )
  }
}

export const applyPreset = (
  current: PrintSettings,
  preset: Partial<PrintSettings>
): PrintSettings => ({ ...current, ...preset })

// A range input's value as a CSS percentage of its range, clamped;
// tool.module.css paints the slider's ink fill up to it (--fill).
export function fillPercent(
  value: number,
  min: number,
  max: number
) {
  const t = Math.min(
    Math.max((value - min) / (max - min), 0),
    1
  )
  return `${Math.round(t * 1000) / 10}%`
}
