import { DESCRIPTION, TITLE } from '../site'
import { SiteLinks } from './TopBar'
import styles from './tool.module.css'

// The site icon, app/icon.svg, as decoration; lazy, so a copy hidden
// with display: none is not fetched.
export function SiteIcon({
  className
}: {
  className: string
}) {
  return (
    // biome-ignore lint/performance/noImgElement: app/icon.svg is served as-is at /icon.svg
    <img
      className={className}
      src="/icon.svg"
      alt=""
      loading="lazy"
      width={16}
      height={16}
    />
  )
}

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
