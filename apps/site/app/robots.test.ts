import { describe, expect, it } from 'vitest'

import robots from './robots'
import { SITE_URL } from './site'

describe('robots', () => {
  it('allows everything and sends the Content-Signal', () => {
    expect(robots().rules).toEqual({
      userAgent: '*',
      allow: '/',
      other: {
        'Content-Signal':
          'ai-train=no, search=yes, ai-input=yes'
      }
    })
  })

  it('does not disallow the noindex pages', () => {
    expect(JSON.stringify(robots())).not.toContain(
      'disallow'
    )
  })

  it('points at the sitemap', () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })
})
