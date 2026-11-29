import { DESCRIPTION, TITLE } from '../site'
import styles from './tool.module.css'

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
