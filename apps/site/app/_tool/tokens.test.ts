import { DEFAULT_SETTINGS } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'
import {
  exportJson,
  exportTs,
  usageSnippet
} from './exportCode'
import { tokens } from './tokens'

const kinds = (code: string) =>
  tokens(code)
    .filter((t) => t.kind !== 'text')
    .map((t) => `${t.kind}:${t.text}`)

describe('tokens', () => {
  it('joins back to the code it was given', () => {
    for (const code of [
      exportJson(DEFAULT_SETTINGS),
      exportTs(DEFAULT_SETTINGS),
      usageSnippet('json'),
      usageSnippet('ts'),
      'npm install newspaper-image'
    ])
      expect(
        tokens(code)
          .map((t) => t.text)
          .join('')
      ).toBe(code)
  })

  it('marks a JSX tag, its attributes and strings', () => {
    expect(
      kinds('<NewspaperImage src="/a.jpg" alt />')
    ).toEqual([
      'punct:<',
      'tag:NewspaperImage',
      'attr:src',
      'punct:=',
      'string:"/a.jpg"',
      'attr:alt',
      'punct:/>'
    ])
  })

  it('marks keywords, object keys and numbers', () => {
    expect(kinds("import x from 'y'")).toEqual([
      'keyword:import',
      'keyword:from',
      "string:'y'"
    ])
    expect(kinds('{ "cell": 3.1, angle: 45 }')).toEqual([
      'punct:{',
      'attr:"cell"',
      'punct::',
      'number:3.1',
      'punct:,',
      'attr:angle',
      'punct::',
      'number:45',
      'punct:}'
    ])
  })

  it('marks the shell command', () => {
    expect(kinds('npm install newspaper-image')).toEqual([
      'keyword:npm',
      'keyword:install'
    ])
  })
})
