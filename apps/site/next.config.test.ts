import { describe, expect, it } from 'vitest'

import nextConfig from './next.config'

describe('next.config', () => {
  it('links the summary and sitemap from /, and varies on Accept', async () => {
    const rules = (await nextConfig.headers?.()) ?? []
    expect(rules).toHaveLength(1)
    expect(rules[0].source).toBe('/')
    expect(rules[0].headers).toEqual([
      {
        key: 'Link',
        value:
          '</llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="describedby"; type="application/xml"'
      },
      { key: 'Vary', value: 'Accept' }
    ])
  })

  it('rewrites Accept: text/markdown on / to /index.md, before files', async () => {
    const rewrites = await nextConfig.rewrites?.()
    expect(rewrites).toEqual({
      beforeFiles: [
        {
          source: '/',
          has: [
            {
              type: 'header',
              key: 'accept',
              value: '.*text/markdown.*'
            }
          ],
          destination: '/index.md'
        }
      ]
    })
  })
})
