import type { PrintSettings } from 'newspaper-image/core'

import { PRESETS } from '../presets'
import { CONTROLS, type Control } from './controls'
import styles from './tool.module.css'

interface PanelProps {
  settings: PrintSettings
  hidden: boolean
  onChange: (
    key: keyof PrintSettings,
    value: unknown
  ) => void
  onPreset: (name: string) => void
  onReset: () => void
}

function Field({
  control,
  value,
  onChange
}: {
  control: Control
  value: unknown
  onChange: PanelProps['onChange']
}) {
  const id = `control-${control.key}`
  switch (control.kind) {
    case 'select':
      return (
        <select
          id={id}
          value={String(value)}
          onChange={(e) =>
            onChange(control.key, Number(e.target.value))
          }
        >
          {control.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case 'color':
      return (
        <input
          id={id}
          type="color"
          value={String(value).toLowerCase()}
          onChange={(e) =>
            onChange(control.key, e.target.value)
          }
        />
      )
    case 'check':
      return (
        <input
          id={id}
          type="checkbox"
          checked={value === 1}
          onChange={(e) =>
            onChange(control.key, e.target.checked ? 1 : 0)
          }
        />
      )
    case 'range':
      return (
        <input
          id={id}
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          onChange={(e) =>
            onChange(control.key, e.target.valueAsNumber)
          }
        />
      )
  }
}

export function Panel({
  settings,
  hidden,
  onChange,
  onPreset,
  onReset
}: PanelProps) {
  return (
    <aside
      className={`${styles.panel} ${hidden ? styles.panelHidden : ''}`}
      aria-label="Print settings"
    >
      <div className={styles.buttons}>
        {Object.keys(PRESETS).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onPreset(name)}
          >
            {name}
          </button>
        ))}
        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
      {CONTROLS.map((group) => (
        <section key={group.heading}>
          <h2>{group.heading}</h2>
          {group.controls.map((control) => {
            const value = settings[control.key]
            return (
              <div
                key={control.key}
                className={`${styles.row} ${control.kind === 'check' ? styles.check : ''}`}
              >
                <label htmlFor={`control-${control.key}`}>
                  {control.label}
                  <small>{control.key}</small>
                </label>
                <Field
                  control={control}
                  value={value}
                  onChange={onChange}
                />
                {control.kind === 'range' ? (
                  <output>{String(value)}</output>
                ) : null}
              </div>
            )
          })}
        </section>
      ))}
    </aside>
  )
}
