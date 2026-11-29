'use client'

import { NewspaperImage } from 'newspaper-image'

import { PHOTO_CREDIT } from '../site'
import { SAMPLES } from './Photos'
import { usePrintSettings } from './printContext'
import styles from './tool.module.css'

// A sample photo printed with the tool's live settings, with its
// caption and credit.
export function Art({
  sample,
  className
}: {
  sample: (typeof SAMPLES)[number]['id']
  className?: string
}) {
  const settings = usePrintSettings()
  const photo = SAMPLES.find((s) => s.id === sample)
  if (!photo) return null
  return (
    <figure className={`${styles.art} ${className ?? ''}`}>
      <NewspaperImage
        className={styles.artImage}
        src={photo.src}
        alt={photo.alt}
        fit="cover"
        settings={settings}
      />
      <figcaption className={styles.caption}>
        {photo.caption ? (
          <span>{photo.caption}</span>
        ) : null}
        <span className={styles.credit}>
          {PHOTO_CREDIT}
        </span>
      </figcaption>
    </figure>
  )
}
