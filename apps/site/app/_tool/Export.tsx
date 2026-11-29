import type { PrintSettings } from 'newspaper-image/core'
import { type ReactNode, useState } from 'react'

import { Art } from './Art'
import { COPY_FAILED, copyText } from './clipboard'
import {
  type ExportFormat,
  exportJson,
  exportTs,
  usageSnippet
} from './exportCode'
import styles from './tool.module.css'

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: 'json', label: 'JSON' },
  { id: 'ts', label: 'TypeScript' }
]

function CodeBlock({
  code,
  shown
}: {
  code: string
  shown?: ReactNode
}) {
  const [state, setState] = useState<
    'idle' | 'ok' | 'failed'
  >('idle')
  return (
    <div className={styles.code}>
      <pre>{shown ?? <code>{code}</code>}</pre>
      <button
        type="button"
        onClick={async () =>
          setState((await copyText(code)) ? 'ok' : 'failed')
        }
      >
        Copy
      </button>
      <p role="status">
        {state === 'ok' ? 'Copied' : null}
        {state === 'failed' ? COPY_FAILED : null}
      </p>
    </div>
  )
}

// usage: the usage snippet per format, highlighted on the server.
export function Export({
  settings,
  usage
}: {
  settings: PrintSettings
  usage?: Record<ExportFormat, ReactNode>
}) {
  const [format, setFormat] = useState<ExportFormat>('json')
  const code =
    format === 'json'
      ? exportJson(settings)
      : exportTs(settings)
  const file =
    format === 'json' ? 'settings.json' : 'settings.ts'
  return (
    <section
      className={`${styles.section} ${styles.export}`}
    >
      <div>
        <p className={styles.kicker}>Your settings</p>
        <h2>Use these settings</h2>
        <p>
          File this as {file} beside your component, then
          hand it to the settings prop. That is all it
          takes.
        </p>
        <Art sample="bg" />
      </div>
      <div>
        <div className={styles.formats}>
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={format === f.id}
              className={format === f.id ? styles.on : ''}
              onClick={() => setFormat(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <CodeBlock key={`settings-${format}`} code={code} />
        <h3>Then put a photograph to press with them</h3>
        <CodeBlock
          key={`usage-${format}`}
          code={usageSnippet(format)}
          shown={usage?.[format]}
        />
      </div>
    </section>
  )
}
