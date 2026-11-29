import { PHOTO_HOLDER } from '../site'
import styles from './tool.module.css'

export function LeadCaption({
  credit
}: {
  credit: boolean
}) {
  return (
    <figcaption className={styles.caption}>
      <span className={styles.keys}>
        H hides the panel · Space replays · S scrubs
      </span>
      {credit ? (
        <span className={styles.credit}>
          Photo © {PHOTO_HOLDER}
        </span>
      ) : null}
    </figcaption>
  )
}
