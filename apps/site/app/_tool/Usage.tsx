import type { ReactNode } from 'react'

import { PHOTO_HOLDER } from '../site'
import { ScrollDemo } from './ScrollDemo'
import styles from './tool.module.css'

const STORIES = [
  { id: 'install', label: 'Install' },
  { id: 'smallest-use', label: 'The smallest use' },
  { id: 'props', label: 'Props' },
  { id: 'two-things', label: 'Two things to know' },
  { id: 'fade-on-scroll', label: 'Fade on scroll' }
] as const

function Story({
  id,
  kicker,
  headline,
  condensed = false,
  children
}: {
  id: (typeof STORIES)[number]['id']
  kicker: string
  headline: string
  condensed?: boolean
  children: ReactNode
}) {
  return (
    <article id={id} className={styles.story}>
      <p className={styles.kicker}>{kicker}</p>
      <h3
        className={
          condensed
            ? `${styles.headline} ${styles.condensed}`
            : styles.headline
        }
      >
        {headline}
      </h3>
      {children}
    </article>
  )
}

export function Usage() {
  return (
    <>
      <section
        className={styles.second}
        aria-labelledby="how-to-use-it"
      >
        <div className={styles.strip}>
          <h2 id="how-to-use-it">How to use it</h2>
          <nav aria-label="Stories in How to use it">
            {STORIES.map(({ id, label }) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
        </div>

        <Story
          id="install"
          kicker="Start here"
          headline="Install"
        >
          <div className={styles.code}>
            <pre>
              <code>npm install newspaper-image</code>
            </pre>
          </div>
        </Story>

        <Story
          id="smallest-use"
          kicker="Basics"
          headline="The smallest use"
        >
          <p>
            <code>{'<NewspaperImage src alt />'}</code>{' '}
            shows the default print, standing still. Give it
            the photo's address in <code>src</code> and a
            description of the photo in <code>alt</code>.
          </p>
        </Story>

        <div className={styles.railStories}>
          <Story
            id="props"
            kicker="Reference"
            headline="Props you will reach for"
          >
            <ul>
              <li>
                <code>settings</code>: the object you copied
                above. Any single setting, such as{' '}
                <code>cell</code> or <code>ink</code>, also
                works as its own prop and overrides{' '}
                <code>settings</code>.
              </li>
              <li>
                <code>fromSrc</code> and <code>reveal</code>
                : <code>fromSrc</code> is a second photo,
                and <code>reveal</code> (0 to 1, default 1)
                prints from it to <code>src</code>.
              </li>
              <li>
                <code>fade</code>: 0 to 1, default 0. At 1
                the clean photo shows.
              </li>
              <li>
                <code>printIn</code>: starts as blank paper
                that prints in when the page loads.{' '}
                <code>printInMs</code> sets how long
                (default 600).{' '}
                <code>respectReducedMotion</code> skips the
                print-in for readers who ask their device
                for reduced motion.
              </li>
              <li>
                <code>fit</code> and <code>position</code>:{' '}
                <code>fit</code> is <code>'cover'</code>{' '}
                (default) or <code>'fill'</code>.{' '}
                <code>position</code> is <code>[x, y]</code>
                , each 0 to 1 (default{' '}
                <code>[0.5, 0.5]</code>), and picks which
                part of a cropped photo stays in view.
              </li>
            </ul>
          </Story>

          <Story
            id="two-things"
            kicker="Before you ship"
            headline="Two things to know"
            condensed
          >
            <ul>
              <li>
                A photo from another site needs that site to
                allow it (CORS) and{' '}
                <code>crossOrigin="anonymous"</code> on the
                component. Without both, the plain photo
                shows.
              </li>
              <li>
                Without WebGL2 or JavaScript, readers see
                the plain photo.
              </li>
            </ul>
          </Story>
        </div>

        <Story
          id="fade-on-scroll"
          kicker="See it work"
          headline="Fade on scroll"
        >
          <p>
            Here <code>fade</code> follows the scroll
            position.
          </p>
          <ScrollDemo />
        </Story>
      </section>

      <footer className={styles.footer}>
        <p>
          The code is MIT licensed. The sample photos are ©{' '}
          {PHOTO_HOLDER}, all rights reserved.
        </p>
      </footer>
    </>
  )
}
