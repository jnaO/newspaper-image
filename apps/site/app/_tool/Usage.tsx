import { ScrollDemo } from './ScrollDemo'
import styles from './tool.module.css'

const REPO = 'https://github.com/jnaO/newspaper-image'

export function Usage() {
  return (
    <>
      <section className={styles.section}>
        <h2>How to use it</h2>

        <h3>Install</h3>
        <div className={styles.code}>
          <pre>
            <code>npm install newspaper-image</code>
          </pre>
        </div>

        <h3>The smallest use</h3>
        <p>
          <code>{'<NewspaperImage src alt />'}</code> shows
          the default print, standing still. Give it the
          photo's address in <code>src</code> and a
          description of the photo in <code>alt</code>.
        </p>

        <h3>Props you will reach for</h3>
        <ul>
          <li>
            <code>settings</code>: the object you copied
            above. Any single setting, such as{' '}
            <code>cell</code> or <code>ink</code>, also
            works as its own prop and overrides{' '}
            <code>settings</code>.
          </li>
          <li>
            <code>fromSrc</code> and <code>reveal</code>:{' '}
            <code>fromSrc</code> is a second photo, and{' '}
            <code>reveal</code> (0 to 1, default 1) prints
            from it to <code>src</code>.
          </li>
          <li>
            <code>fade</code>: 0 to 1, default 0. At 1 the
            clean photo shows.
          </li>
          <li>
            <code>printIn</code>: starts as blank paper that
            prints in when the page loads.{' '}
            <code>printInMs</code> sets how long (default
            600). <code>respectReducedMotion</code> skips
            the print-in for readers who ask their device
            for reduced motion.
          </li>
          <li>
            <code>fit</code> and <code>position</code>:{' '}
            <code>fit</code> is <code>'cover'</code>{' '}
            (default) or <code>'fill'</code>.{' '}
            <code>position</code> is <code>[x, y]</code>,
            each 0 to 1 (default <code>[0.5, 0.5]</code>),
            and picks which part of a cropped photo stays in
            view.
          </li>
        </ul>

        <h3>Two things to know</h3>
        <ul>
          <li>
            A photo from another site needs that site to
            allow it (CORS) and{' '}
            <code>crossOrigin="anonymous"</code> on the
            component. Without both, the plain photo shows.
          </li>
          <li>
            Without WebGL2 or JavaScript, readers see the
            plain photo.
          </li>
        </ul>

        <h3>Fade on scroll</h3>
        <p>
          Here <code>fade</code> follows the scroll
          position.
        </p>
        <ScrollDemo />
      </section>

      <footer className={styles.footer}>
        <p>
          <a href={REPO}>newspaper-image on GitHub</a>. The
          code is MIT licensed. The sample photos are © Jan,
          all rights reserved.
        </p>
        <p>
          <a href="https://jnao.se">jnao.se</a>
        </p>
      </footer>
    </>
  )
}
