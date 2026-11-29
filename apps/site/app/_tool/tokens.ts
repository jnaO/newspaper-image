export type TokenKind =
  | 'text'
  | 'keyword'
  | 'tag'
  | 'attr'
  | 'string'
  | 'number'
  | 'punct'

export interface Token {
  kind: TokenKind
  text: string
}

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'type',
  'npm',
  'install'
])

const PATTERN =
  /(?<string>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(?<open><\/?(?=[A-Za-z]))|(?<close>\/?>)|(?<word>[A-Za-z_$][\w$]*)|(?<number>\d+(?:\.\d+)?)|(?<punct>[{}()[\],:;=])|(?<other>\s+|.)/gy

// Splits the site's JSON, TS, JSX and shell snippets into tokens whose
// texts join back to the code. Keys and JSX attributes are 'attr'.
export function tokens(code: string): Token[] {
  const out: Token[] = []
  let inTag = false
  let tagName = false
  const push = (kind: TokenKind, text: string) => {
    const last = out[out.length - 1]
    if (kind === 'text' && last?.kind === 'text')
      last.text += text
    else out.push({ kind, text })
  }
  for (const m of code.matchAll(PATTERN)) {
    const g = m.groups ?? {}
    const text = m[0]
    const rest = code.slice((m.index ?? 0) + text.length)
    if (g.string)
      push(/^\s*:/.test(rest) ? 'attr' : 'string', text)
    else if (g.open) {
      push('punct', text)
      inTag = true
      tagName = true
    } else if (g.close) {
      push(inTag ? 'punct' : 'text', text)
      inTag = false
    } else if (g.word) {
      if (tagName) push('tag', text)
      else if (KEYWORDS.has(text)) push('keyword', text)
      else if (inTag || /^\s*:|^=(?!=)/.test(rest))
        push('attr', text)
      else push('text', text)
      tagName = false
    } else if (g.number) push('number', text)
    else if (g.punct) push('punct', text)
    else push('text', text)
  }
  return out
}
