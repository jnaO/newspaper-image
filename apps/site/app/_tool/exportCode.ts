import type { PrintSettings } from 'newspaper-image/core'

export type ExportFormat = 'json' | 'ts'

export const exportJson = (settings: PrintSettings) =>
  `${JSON.stringify(settings, null, 2)}\n`

// The object in this repo's Biome format: 2-space indent, single
// quotes, unquoted keys, no semicolons, no trailing commas.
export function exportTs(settings: PrintSettings) {
  const lines = Object.entries(settings).map(
    ([key, value]) =>
      `  ${key}: ${typeof value === 'string' ? `'${value}'` : value}`
  )
  return `import type { PrintSettings } from 'newspaper-image'

export const settings: PrintSettings = {
${lines.join(',\n')}
}
`
}

const SETTINGS_IMPORT: Record<ExportFormat, string> = {
  json: "import settings from './settings.json'",
  ts: "import { settings } from './settings'"
}

export function usageSnippet(format: ExportFormat) {
  return `import { NewspaperImage } from 'newspaper-image'
${SETTINGS_IMPORT[format]}

<NewspaperImage
  src="/your-photo.jpg"
  alt="Describe your photo"
  settings={settings}
/>
`
}
