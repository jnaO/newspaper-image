import type { Metadata } from 'next'

import { PrintCheck } from '../PrintCheck'

export const metadata: Metadata = {
  title: 'newspaper-image print check',
  robots: { index: false }
}

export default function Page() {
  return <PrintCheck />
}
