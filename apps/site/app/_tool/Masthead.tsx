import { DESCRIPTION, TITLE } from '../site'
import { SiteIcon } from './SiteIcon'
import { SiteLinks } from './TopBar'
import styles from './tool.module.css'

// The band over the second page of the two-page spread, as tall as the
// Masthead's row: the site links and the site icon, then the running
// head; hidden in the other layouts.
export function Folio() {
  return (
    <div className={styles.folio}>
      <div className={styles.folioBand}>
        <SiteLinks className={styles.folioLinks} notes>
          <SiteIcon className={styles.folioArt} />
        </SiteLinks>
      </div>
      <p className={styles.meta} aria-hidden="true">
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
