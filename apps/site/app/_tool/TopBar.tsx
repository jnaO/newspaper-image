import type { ReactNode } from 'react'

import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
import { MARK_PLATES } from './markPlates'
import styles from './tool.module.css'

const MARK = 'mark'

const LINKS: {
  href: string
  label: string
  icon: string
  wide?: boolean
  note: string
}[] = [
  {
    href: REPO_URL,
    label: 'GitHub',
    icon: '\uF09B',
    note: 'the source'
  },
  {
    href: NPM_URL,
    label: 'npm',
    icon: '\uE71E',
    wide: true,
    note: 'the package'
  },
  {
    href: AUTHOR_URL,
    label: 'jnao.se',
    icon: MARK,
    note: 'the author'
  }
]

function JnaoMark() {
  return (
    <svg
      className={styles.mark}
      viewBox="0 0 994 981"
      aria-hidden="true"
      focusable="false"
    >
      {MARK_PLATES.map(({ d, fill, opacity }) => (
        <path
          key={fill}
          d={d}
          fill={fill}
          fillOpacity={opacity}
        />
      ))}
    </svg>
  )
}

function Icon({
  icon,
  wide
}: {
  icon: string
  wide?: boolean
}) {
  if (icon === MARK) return <JnaoMark />
  return (
    <span
      className={
        wide
          ? `${styles.icon} ${styles.wordmark}`
          : styles.icon
      }
      aria-hidden="true"
    >
      {icon}
    </span>
  )
}

// Rendered by TopBar and by Folio (Masthead.tsx); tool.module.css shows one of the two per layout.
// With notes, each link is an entry: the link, then its note. Children
// render after the links.
export function SiteLinks({
  className,
  notes = false,
  children
}: {
  className: string
  notes?: boolean
  children?: ReactNode
}) {
  return (
    <nav className={className}>
      {LINKS.map(({ href, label, icon, wide, note }) => {
        const link = (
          <a key={href} href={href}>
            <Icon icon={icon} wide={wide} />
            {label}
          </a>
        )
        if (!notes) return link
        return (
          <p key={href} className={styles.entry}>
            {link}
            <span className={styles.entryNote}>{note}</span>
          </p>
        )
      })}
      {children}
    </nav>
  )
}

export function TopBar() {
  return (
    <header className={styles.topBar}>
      <SiteLinks className={styles.links} />
    </header>
  )
}
