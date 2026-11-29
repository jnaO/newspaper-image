import type { Fit } from './core/geometry.js'
import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from './core/settings.js'

const SETTING_KEYS = Object.keys(
  DEFAULT_SETTINGS
) as (keyof PrintSettings)[]

const isSettingKey = (
  key: string
): key is keyof PrintSettings =>
  Object.hasOwn(DEFAULT_SETTINGS, key)

// The PrintSettings keys of `props` with a defined value, and every
// other prop.
export function splitSettings<T extends object>(
  props: T
): [Partial<PrintSettings>, Omit<T, keyof PrintSettings>] {
  const settings: Record<string, unknown> = {}
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (!isSettingKey(key)) rest[key] = value
    else if (value !== undefined) settings[key] = value
  }
  return [
    settings as Partial<PrintSettings>,
    rest as Omit<T, keyof PrintSettings>
  ]
}

// CSS object-fit and object-position for a placement.
export const placementStyle = (
  fit: Fit,
  [x, y]: [number, number]
) => ({
  objectFit: fit,
  objectPosition: `${x * 100}% ${y * 100}%`
})

// Equal for settings with equal values.
export const settingsKey = (settings: PrintSettings) =>
  JSON.stringify(SETTING_KEYS.map((key) => settings[key]))
