import { AUTHOR_URL, NPM_URL, REPO_URL } from '../site'
import styles from './tool.module.css'

const LINKS = [
  { href: REPO_URL, label: 'GitHub', icon: '' },
  { href: NPM_URL, label: 'npm', icon: '󰛴' },
  { href: AUTHOR_URL, label: 'jnao.se', icon: '' }
]

export function TopBar() {
  return (
    <header className={styles.topBar}>
      <p className={styles.keys}>
        H hides the panel · Space replays · S scrubs
      </p>
      <nav className={styles.links}>
        {LINKS.map(({ href, label, icon }) => (
          <a key={href} href={href}>
            <span
              className={styles.icon}
              aria-hidden="true"
            >
              {icon}
            </span>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
