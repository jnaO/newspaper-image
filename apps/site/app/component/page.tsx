import { NewspaperImage } from 'newspaper-image'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { ComponentControls } from './ComponentControls'
import styles from './component.module.css'
import { settings as settingsTs } from './settings'
import settings from './settings.json'

export const metadata: Metadata = {
  title: 'NewspaperImage check',
  robots: { index: false }
}

// The same server under the other loopback name, a different origin
// that sends no CORS header. Null on any other host.
function otherOrigin(host: string | null) {
  const match = host?.match(
    /^(localhost|127\.0\.0\.1)(:\d+)?$/
  )
  if (!match) return null
  const name =
    match[1] === 'localhost' ? '127.0.0.1' : 'localhost'
  return `http://${name}${match[2] ?? ''}`
}

export default async function ComponentPage() {
  const other = otherOrigin((await headers()).get('host'))
  return (
    <main className={styles.main}>
      <h1>NewspaperImage</h1>
      <p>
        Each photo below shows the newspaper print in a
        different way.{' '}
        <Link href="/check">Open the print check</Link>
      </p>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.photo}
          src="/samples/bg.jpg"
          alt="A landscape photo printed as newsprint"
          width={2000}
          height={1126}
        />
        <figcaption>
          With no settings: the default print, standing
          still.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.photo}
          src="/samples/forest.jpg"
          alt="A forest printed in one blue ink"
          width={2400}
          height={1176}
          settings={settings}
          cell={6}
        />
        <figcaption>
          Settings from a saved file, printed in one blue
          ink with coarser dots.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.photo}
          src="/samples/forest.jpg"
          alt="A forest printed in one blue ink, from a TypeScript settings file"
          width={2400}
          height={1176}
          settings={settingsTs}
        />
        <figcaption>
          The same settings, saved as a TypeScript file.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.box}
          src="/samples/fireweed.jpg"
          alt="Fireweed, stretched to fill a wide box"
          width={901}
          height={1600}
          fit="fill"
        />
        <figcaption>
          A tall photo stretched to fill a wide box.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.box}
          src="/samples/forest.jpg"
          alt="A forest, cropped to its left edge"
          width={2400}
          height={1176}
          position={[0, 0.5]}
        />
        <figcaption>
          A wide photo cropped to its left edge.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <NewspaperImage
          className={styles.photo}
          src="/samples/bg.jpg"
          alt="A landscape photo printing in from blank paper"
          width={2000}
          height={1126}
          printIn
        />
        <figcaption>
          Blank paper that prints in when the page loads.
          Reload the page to see it again.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        <ComponentControls />
        <figcaption>
          Move reveal to print from the first photo to the
          second, and fade to show the clean photo.
        </figcaption>
      </figure>

      <figure className={styles.figure}>
        {other ? (
          <NewspaperImage
            className={styles.box}
            src={`${other}/samples/fireweed.jpg`}
            alt="Fireweed, shown as a plain photo"
            width={901}
            height={1600}
          />
        ) : null}
        <figcaption>
          {other
            ? "This photo comes from another site that doesn't allow printing it, so it shows as a plain photo."
            : 'To see a photo from another site that shows as a plain photo, open this page on localhost.'}
        </figcaption>
      </figure>
    </main>
  )
}
