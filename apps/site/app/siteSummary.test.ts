import { describe, expect, it } from 'vitest'

import { NPM_URL, REPO_URL, SITE_URL } from './site'
import { siteSummary } from './siteSummary'

describe('siteSummary', () => {
  const text = siteSummary()
  const lines = text.split('\n')

  it('starts with the title and the description', () => {
    expect(lines[0]).toBe('# newspaper-image')
    expect(lines[2]).toMatch(/^> .+/)
  })

  it('says how to install', () => {
    expect(text).toContain('npm install newspaper-image')
    expect(text).toContain('React 19 or later')
    expect(text).toContain('newspaper-image/core')
  })

  it('shows the smallest use and the copied settings', () => {
    expect(text).toContain('<NewspaperImage')
    expect(text).toContain('settings={settings}')
  })

  it('links the tool, the repository and npm', () => {
    expect(text).toContain(`](${SITE_URL})`)
    expect(text).toContain(`](${REPO_URL})`)
    expect(text).toContain(`](${NPM_URL})`)
  })

  it('ends with one newline', () => {
    expect(text.endsWith('\n')).toBe(true)
    expect(text.endsWith('\n\n')).toBe(false)
  })
})
