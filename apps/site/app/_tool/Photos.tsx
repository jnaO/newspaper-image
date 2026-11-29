import { useRef } from 'react'

import styles from './tool.module.css'

// caption: the place a sample shows, set under it wherever it prints.
export const SAMPLES: {
  id: string
  label: string
  src: string
  alt: string
  caption?: string
}[] = [
  {
    id: 'bg',
    label: 'Landscape',
    src: '/samples/bg.jpg',
    alt: 'The Croix de Marseilleveyre, printed as newsprint',
    caption: 'Croix de Marseilleveyre'
  },
  {
    id: 'forest',
    label: 'Forest',
    src: '/samples/forest.jpg',
    alt: 'A forest, printed as newsprint'
  },
  {
    id: 'fireweed',
    label: 'Fireweed',
    src: '/samples/fireweed.jpg',
    alt: 'Fireweed, printed as newsprint'
  }
]

export const LOCAL_ALT = 'Your photo, printed as newsprint'

// A choice is a sample id, 'none', or the blob: URL of a local file.
export const isLocal = (choice: string) =>
  choice.startsWith('blob:')

export const sampleSrc = (choice: string) =>
  isLocal(choice)
    ? choice
    : SAMPLES.find((s) => s.id === choice)?.src

export type Which = 'photo' | 'from'

interface PhotosProps {
  photo: string
  from: string
  onChoose: (which: Which, choice: string) => void
  onFile: (which: Which, file: File) => void
}

function PhotoSelect({
  which,
  label,
  note,
  value,
  withNone,
  onChoose,
  onFile
}: {
  which: Which
  label: string
  note: string
  value: string
  withNone: boolean
  onChoose: PhotosProps['onChoose']
  onFile: PhotosProps['onFile']
}) {
  const picker = useRef<HTMLInputElement>(null)
  const id = `control-${which}`
  return (
    <div className={styles.row}>
      <label htmlFor={id}>
        {label}
        <small>{note}</small>
      </label>
      <select
        id={id}
        value={isLocal(value) ? 'local' : value}
        onChange={(e) => {
          if (e.target.value === 'local')
            picker.current?.click()
          else onChoose(which, e.target.value)
        }}
      >
        {withNone ? (
          <option value="none">
            None (the photo itself)
          </option>
        ) : null}
        {SAMPLES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
        <option value="local">Your photo…</option>
      </select>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onFile(which, file)
        }}
      />
    </div>
  )
}

export function Photos({
  photo,
  from,
  onChoose,
  onFile
}: PhotosProps) {
  return (
    <section data-group="photos">
      <h2>Photos</h2>
      <PhotoSelect
        which="photo"
        label="Photo"
        note="src"
        value={photo}
        withNone={false}
        onChoose={onChoose}
        onFile={onFile}
      />
      <PhotoSelect
        which="from"
        label="Print from"
        note="fromSrc"
        value={from}
        withNone
        onChoose={onChoose}
        onFile={onFile}
      />
      <p className={styles.note}>
        Drop a photo on the preview, or choose one. Your
        photos stay on this device.
      </p>
    </section>
  )
}
