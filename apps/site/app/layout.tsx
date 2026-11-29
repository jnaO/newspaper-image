import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

const TITLE = 'newspaper-image: settings tool'
const DESCRIPTION =
  'Tune the newspaper print on your own photos, then copy the settings for <NewspaperImage>.'

export const metadata: Metadata = {
  metadataBase: new URL('https://newspaper-image.jnao.se'),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION }
}

export default function RootLayout({
  children
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
