import { describe, expect, it } from 'vitest'

import {
  DESCRIPTION,
  NPM_URL,
  OPEN_GRAPH,
  REPO_URL,
  SITE_URL,
  SOFTWARE_LD,
  serializeLd,
  TITLE
} from './site'

describe('site facts', () => {
  it('holds the three URLs', () => {
    expect(SITE_URL).toBe('https://newspaper-image.jnao.se')
    expect(REPO_URL).toBe(
      'https://github.com/jnaO/newspaper-image'
    )
    expect(NPM_URL).toBe(
      'https://www.npmjs.com/package/newspaper-image'
    )
  })

  it('shares title and description with openGraph', () => {
    expect(OPEN_GRAPH).toEqual({
      title: TITLE,
      description: DESCRIPTION
    })
  })
})

describe('SOFTWARE_LD', () => {
  it('describes the package as SoftwareSourceCode', () => {
    expect(SOFTWARE_LD).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'newspaper-image',
      url: SITE_URL,
      codeRepository: REPO_URL,
      programmingLanguage: 'TypeScript',
      license: 'https://opensource.org/licenses/MIT',
      author: {
        '@type': 'Person',
        name: 'Jan',
        url: 'https://jnao.se'
      }
    })
    expect(SOFTWARE_LD).not.toHaveProperty('version')
  })
})

describe('serializeLd', () => {
  it('escapes < so the payload cannot close the script tag', () => {
    const text = serializeLd({ a: '</script><b>' })
    expect(text).not.toContain('<')
    expect(JSON.parse(text)).toEqual({ a: '</script><b>' })
  })
})
