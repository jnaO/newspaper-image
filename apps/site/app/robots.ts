import type { MetadataRoute } from 'next'

import { SITE_URL } from './site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      other: {
        'Content-Signal':
          'ai-train=no, search=yes, ai-input=yes'
      }
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  }
}
