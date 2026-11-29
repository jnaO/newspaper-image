import type { ReactNode } from 'react'

import { PHOTO_HOLDER } from '../site'
import { ScrollDemo } from './ScrollDemo'
import styles from './tool.module.css'

const STORIES = [
  { id: 'install', label: 'Installing' },
  { id: 'smallest-use', label: 'The plainest use' },
  { id: 'props', label: 'The props' },
  { id: 'two-things', label: 'Two things to know' },
  { id: 'fade-on-scroll', label: 'Fading on scroll' }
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
          kicker="First things first"
          headline="One command puts it in your project"
        >
          <div className={styles.code}>
            <pre>
              <code>npm install newspaper-image</code>
            </pre>
          </div>
        </Story>

        <Story
          id="smallest-use"
          kicker="The basics"
          headline="The plainest use of all"
        >
          <p>
            <code>{'<NewspaperImage src alt />'}</code> sets
            the default print, standing still. Give it the
            photograph's address in <code>src</code> and a
            plain account of the picture in <code>alt</code>
            . Nothing more is required.
          </p>
        </Story>

        <div className={styles.railStories}>
          <Story
            id="props"
            kicker="For the record"
            headline="The props you will reach for"
          >
            <ul>
              <li>
                <code>settings</code>: the object you copied
                above. Any one setting, such as{' '}
                <code>cell</code> or <code>ink</code>, may
                also be set as a prop of its own, and it
                takes precedence over <code>settings</code>.
              </li>
              <li>
                <code>fromSrc</code> and <code>reveal</code>
                : <code>fromSrc</code> is a second
                photograph, and <code>reveal</code> (0 to 1,
                default 1) carries the print from it over to{' '}
                <code>src</code>.
              </li>
              <li>
                <code>fade</code>: 0 to 1, default 0. At 1
                the print is gone and the clean photograph
                stands alone.
              </li>
              <li>
                <code>printIn</code>: the picture starts as
                blank paper and prints in when the page
                loads. <code>printInMs</code> sets how long
                that takes (default 600).{' '}
                <code>respectReducedMotion</code> skips the
                print-in for readers who have asked their
                device for reduced motion.
              </li>
              <li>
                <code>fit</code> and <code>position</code>:{' '}
                <code>fit</code> is <code>'cover'</code>{' '}
                (default) or <code>'fill'</code>.{' '}
                <code>position</code> is <code>[x, y]</code>
                , each 0 to 1 (default{' '}
                <code>[0.5, 0.5]</code>), and decides which
                part of a cropped photograph stays in view.
              </li>
            </ul>
          </Story>

          <Story
            id="two-things"
            kicker="Before you go to press"
            headline="Two things to know"
            condensed
          >
            <ul>
              <li>
                A photograph from another site will show as
                a plain picture without anyone's leave, but
                printing it takes WebGL, and WebGL needs
                that site's permission (CORS) and{' '}
                <code>crossOrigin="anonymous"</code> on the
                component. Without both, readers get the
                plain photograph.
              </li>
              <li>
                Where WebGL2 or JavaScript is not to be had,
                readers see the plain photograph. Nobody is
                left with a blank space.
              </li>
            </ul>
          </Story>
        </div>

        <Story
          id="fade-on-scroll"
          kicker="See for yourself"
          headline="The print fades as you scroll"
        >
          <p>
            Here <code>fade</code> follows the scroll
            position, from the full print down to the
            photograph.
          </p>
          <ScrollDemo />
        </Story>
      </section>

      <footer className={styles.footer}>
        <p>
          The code is MIT licensed. The sample photos are ©{' '}
          {PHOTO_HOLDER}, all rights reserved.
        </p>
        <p>That concludes this edition. — 30 —</p>
      </footer>
    </>
  )
}
