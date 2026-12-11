const ctaAnchor = /^(?:\?([^\u0000-\u001F\u007F\\\s#?]+)(?:#([A-Za-z][\w:.-]*))?|#([A-Za-z][\w:.-]*))$/u

export interface CtaAnchorTarget {
  fragment?: string
  query?: string
}

/** Parses CTA query parameters, an anchor, or both in browser URL order. */
export function parseCtaAnchor(value: unknown): CtaAnchorTarget | undefined {
  if (typeof value !== 'string') return undefined
  const match = ctaAnchor.exec(value)
  if (!match) return undefined
  const fragment = match[2] ?? match[3]
  return { ...(fragment ? { fragment: `#${fragment}` } : {}), ...(match[1] ? { query: match[1] } : {}) }
}

export function isSafeCtaAnchor(value: unknown): value is string {
  return parseCtaAnchor(value) !== undefined
}

/** Adds a validated query/anchor suffix, preserving existing route parameters. */
export function appendCtaAnchor(href: string, anchor: unknown): string | undefined {
  const target = parseCtaAnchor(anchor)
  if (!target) return undefined
  const hashIndex = href.indexOf('#')
  const base = hashIndex === -1 ? href : href.slice(0, hashIndex)
  const fragment = target.fragment ?? (hashIndex === -1 ? '' : href.slice(hashIndex))
  const separator = base.includes('?') ? (base.endsWith('?') || base.endsWith('&') ? '' : '&') : '?'
  return `${base}${target.query ? `${separator}${target.query}` : ''}${fragment}`
}
