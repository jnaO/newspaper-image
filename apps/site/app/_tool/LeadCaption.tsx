import { PHOTO_CREDIT } from '../site'
import styles from './tool.module.css'

export function LeadCaption({
  credit,
  place
}: {
  credit: boolean
  place?: string
}) {
  return (
    <figcaption className={styles.caption}>
      <span className={styles.keys}>
        Press H to clear the panel · Space to run the press
        again · Shift+Space to run it back · S to scrub by
        hand
      </span>
      {credit ? (
        <span className={styles.credit}>
          {place ? (
            <span className={styles.place}>{place} · </span>
          ) : null}
          {PHOTO_CREDIT}
        </span>
      ) : null}
    </figcaption>
  )
}
