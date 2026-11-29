export const SITE_URL = 'https://newspaper-image.jnao.se'
export const REPO_URL =
  'https://github.com/jnaO/newspaper-image'
export const NPM_URL =
  'https://www.npmjs.com/package/newspaper-image'
export const AUTHOR_URL = 'https://jnao.se'

// The copyright holder in LICENSE, who holds the sample photos
// (public/samples/NOTICE.txt).
export const PHOTO_HOLDER = 'Jan'
export const PHOTO_CREDIT = `Photograph © ${PHOTO_HOLDER}`

export const TITLE = 'newspaper-image: settings tool'
export const DESCRIPTION =
  'Tune the newspaper print on your own photos, then copy the settings for <NewspaperImage>.'

export const OPEN_GRAPH = {
  title: TITLE,
  description: DESCRIPTION
}

export const SOFTWARE_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'newspaper-image',
  description:
    'Print a photo in like a newspaper picture, from halftone dots. A React component and a framework-free WebGL2 core.',
  url: SITE_URL,
  codeRepository: REPO_URL,
  programmingLanguage: 'TypeScript',
  license: 'https://opensource.org/licenses/MIT',
  author: {
    '@type': 'Person',
    name: 'Jan',
    url: AUTHOR_URL
  }
}

export function serializeLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
