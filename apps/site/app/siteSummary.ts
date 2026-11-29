import { NPM_URL, REPO_URL, SITE_URL } from './site'

export function siteSummary(): string {
  const body = [
    '# newspaper-image',
    '> Print a photo in like a newspaper picture, from halftone dots. A React component and a framework-free WebGL2 core.',
    `The tool at ${SITE_URL} tunes the print on your own photos, then exports the settings as JSON or TypeScript to paste into your code.`,
    '## Install',
    '```sh\nnpm install newspaper-image\n```',
    'The component needs React 19 or later. `newspaper-image/core` needs no React.',
    '## Use it',
    'Show a photo with the default print:\n\n```tsx\nimport { NewspaperImage } from \'newspaper-image\'\n\n<NewspaperImage src="/photo.jpg" alt="A view from the top" width={1500} height={845} />\n```',
    'Pass the settings you copied from the tool:\n\n```tsx\nimport settings from \'./settings.json\'\n\n<NewspaperImage src="/photo.jpg" alt="" settings={settings} />\n```',
    `The README lists every prop and setting: ${REPO_URL}`,
    '## Links',
    [
      `- [Settings tool](${SITE_URL}): tune the print on your own photos and copy the settings`,
      `- [README and source](${REPO_URL}): every prop and setting, the core API`,
      `- [npm package](${NPM_URL}): install and versions`
    ].join('\n')
  ].join('\n\n')

  return `${body}\n`
}
