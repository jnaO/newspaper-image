import { describe, expect, it } from 'vitest'

import { SITE_URL } from './site'
import sitemap from './sitemap'

describe('sitemap', () => {
  it('lists / only', () => {
    expect(sitemap()).toEqual([{ url: SITE_URL }])
  })
})
