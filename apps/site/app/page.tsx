import type { Metadata } from 'next'

import { Code } from './_tool/Code'
import { usageSnippet } from './_tool/exportCode'
import { FontsTrial } from './_tool/FontsTrial'
import { Masthead } from './_tool/Masthead'
import { SettingsTool } from './_tool/SettingsTool'
import { TopBar } from './_tool/TopBar'
import styles from './_tool/tool.module.css'
import { PAIRING } from './_tool/typography'
import { Usage } from './_tool/Usage'
import {
  OPEN_GRAPH,
  SOFTWARE_LD,
  serializeLd
} from './site'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { ...OPEN_GRAPH, url: '/' }
}

export default function Page() {
  return (
    <main className={`${styles.root} ${PAIRING}`}>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the payload is a constant with < escaped
        dangerouslySetInnerHTML={{
          __html: serializeLd(SOFTWARE_LD)
        }}
      />
      <FontsTrial />
      <TopBar />
      <SettingsTool
        masthead={<Masthead />}
        usage={{
          json: <Code>{usageSnippet('json')}</Code>,
          ts: <Code>{usageSnippet('ts')}</Code>
        }}
      >
        <Usage />
      </SettingsTool>
    </main>
  )
}
