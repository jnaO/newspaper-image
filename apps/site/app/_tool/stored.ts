import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from 'newspaper-image/core'

import { allControls, inRange } from './controls'

export const STORE_KEY = 'newspaper-image-settings'

// Stored JSON over DEFAULT_SETTINGS: only known keys whose value the
// key's control can hold. Bad JSON gives the defaults.
export function readStored(
  text: string | null
): PrintSettings {
  const settings: Record<string, unknown> = {
    ...DEFAULT_SETTINGS
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text ?? '')
  } catch {
    return settings as unknown as PrintSettings
  }
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    !Array.isArray(parsed)
  ) {
    const stored = parsed as Record<string, unknown>
    for (const control of allControls()) {
      if (inRange(control, stored[control.key])) {
        settings[control.key] = stored[control.key]
      }
    }
  }
  return settings as unknown as PrintSettings
}
