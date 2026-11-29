import { type TokenKind, tokens } from './tokens'
import styles from './tool.module.css'

const CLASS: Record<TokenKind, string | undefined> = {
  text: undefined,
  keyword: styles.tkKeyword,
  tag: styles.tkTag,
  attr: styles.tkAttr,
  string: styles.tkString,
  number: styles.tkString,
  punct: undefined
}

// A <code> of the snippet split into coloured tokens, or set whole as
// one token of kind. A server component: the tokenizer is not shipped
// to the browser.
export function Code({
  children,
  kind
}: {
  children: string
  kind?: TokenKind
}) {
  const list = kind
    ? [{ kind, text: children }]
    : tokens(children)
  return (
    <code>
      {list.map((t, i) =>
        CLASS[t.kind] ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: the token list is static
          <span key={i} className={CLASS[t.kind]}>
            {t.text}
          </span>
        ) : (
          t.text
        )
      )}
    </code>
  )
}
