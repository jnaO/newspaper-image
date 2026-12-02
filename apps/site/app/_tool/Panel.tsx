import type { PrintSettings } from 'newspaper-image/core'
import type { CSSProperties, ReactNode } from 'react'

import { PRESETS } from '../presets'
import {
  CONTROLS,
  type Control,
  fillPercent,
  shownIn
} from './controls'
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
  speed: number
  onSpeed: (speed: number) => void
  fade: number
  onFade: (fade: number) => void
  scrub: boolean
  readout: string
  onReveal: () => void
  onLeave: () => void
  onScrub: () => void
  onPrintIn: () => void
  onCopy: () => void
  children?: ReactNode
}

// A range that belongs to the page, not to PrintSettings.
function PageRange({
  id,
  label,
  note,
  min,
  max,
  step,
  value,
  onChange
}: {
  id: string
  label: string
  note: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className={styles.row}>
      <label htmlFor={id}>
        {label}
        <small>{note}</small>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={
          {
            '--fill': fillPercent(value, min, max)
          } as CSSProperties
        }
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
      <output>{value}</output>
    </div>
  )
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
          style={
            {
              '--fill': fillPercent(
                Number(value),
                control.min,
                control.max
              )
            } as CSSProperties
          }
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
  onReset,
  speed,
  onSpeed,
  fade,
  onFade,
  scrub,
  readout,
  onReveal,
  onLeave,
  onScrub,
  onPrintIn,
  onCopy,
  children
}: PanelProps) {
  return (
    <aside
      className={`${styles.panel} ${hidden ? styles.panelHidden : ''}`}
      aria-label="Print settings"
      data-panel=""
    >
      <div className={styles.panelBody}>
        <div className={styles.actions}>
          <div className={styles.buttons}>
            <button type="button" onClick={onReveal}>
              ▶ Reveal
            </button>
            <button type="button" onClick={onLeave}>
              ◀ Leave
            </button>
            <button
              type="button"
              className={scrub ? styles.on : ''}
              aria-pressed={scrub}
              onClick={onScrub}
            >
              Scrub
            </button>
            <button type="button" onClick={onPrintIn}>
              Print in
            </button>
            <button type="button" onClick={onCopy}>
              Copy settings
            </button>
          </div>
          <div className={styles.readout}>{readout}</div>
        </div>
        <div
          className={`${styles.buttons} ${styles.presets}`}
        >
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
        <div className={styles.groups}>
          {children}
          {CONTROLS.map((group) => (
            <section
              key={group.heading}
              data-group={group.heading.toLowerCase()}
            >
              <h2>{group.heading}</h2>
              {group.controls
                .filter((control) =>
                  shownIn(control, settings.mode)
                )
                .map((control) => {
                  const value = settings[control.key]
                  return (
                    <div
                      key={control.key}
                      className={`${styles.row} ${control.kind === 'check' ? styles.check : ''}`}
                    >
                      <label
                        htmlFor={`control-${control.key}`}
                      >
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
              {group.heading === 'Reveal' ? (
                <PageRange
                  id="control-speed"
                  label="Slow-mo ×"
                  note="preview only"
                  min={1}
                  max={8}
                  step={0.5}
                  value={speed}
                  onChange={onSpeed}
                />
              ) : null}
              {group.heading === 'Fade' ? (
                <PageRange
                  id="control-fade"
                  label="Fade to photo"
                  note="fade"
                  min={0}
                  max={1}
                  step={0.01}
                  value={fade}
                  onChange={onFade}
                />
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </aside>
  )
}
