import { DESCRIPTION, TITLE } from '../site'
import styles from './tool.module.css'

// The running head over the second page of the two-page spread, as
// tall as the Masthead's row; hidden in the other layouts.
export function Folio() {
  return (
    <div className={styles.folio} aria-hidden="true">
      <p className={styles.meta}>
        {TITLE} · Second page · How to use it
      </p>
    </div>
  )
}

export function Masthead() {
  return (
    <header className={styles.masthead}>
      <p className={styles.nameplate}>{TITLE}</p>
      <p className={styles.tagline}>{DESCRIPTION}</p>
      <p className={styles.meta}>
        For React 19 and later · Prints with WebGL2 · MIT
        licence
      </p>
    </header>
  )
}
