import { isSafeCtaAnchor } from './shared/cta-anchor.js'

const hasUnsafeCharacters = /[\u0000-\u001F\u007F\\\s]/u
const absoluteHttpUrl = /^https?:\/\//iu

const fragmentIdentifier = /^#[A-Za-z][\w:.-]*$/u

/** Whether a value is a safe fragment identifier for a same-page or content-targeted CTA. */
export function isSafeFragmentIdentifier(value: unknown): value is string {
  return typeof value === 'string' && fragmentIdentifier.test(value)
}

/** Safe CTA targets include web URLs, contact links, routes, fragments and messaging app URLs. */
export function isSafeCtaHref(value: unknown): value is string {
  return isSafeWebUrl(value) || isSafeContactUrl(value) || isSafeCtaAnchor(value)
    || (typeof value === 'string' && (/^whatsapp:/iu.test(value) ? isSafeMessagingUrl(value, 'whatsapp') : /^sgnl:/iu.test(value) && isSafeMessagingUrl(value, 'signal')))
}

function isSafeContactUrl(value: unknown): value is string {
  if (typeof value !== 'string' || hasUnsafeCharacters.test(value)) return false
  if (!/^(?:mailto|tel):/iu.test(value)) return false
  try {
    const url = new URL(value)
    const target = decodeURIComponent(url.pathname)
    if (url.hash || hasUnsafeCharacters.test(target)) return false
    if (url.protocol === 'mailto:') return /^[^@<>(),;:/?#]+@[^@<>(),;:/?#]+$/u.test(target)
    return url.search === '' && /^\+?[0-9][0-9().-]*(?:;ext=[0-9]+)?$/u.test(target)
  } catch {
    return false
  }
}

/**
 * Whether a value is a safe HTTP(S) absolute URL or a same-origin root-relative URL.
 * Protocol-relative URLs are deliberately not accepted.
 */
export function isSafeWebUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || hasUnsafeCharacters.test(value)) {
    return false
  }

  if (value.startsWith('/')) {
    return !value.startsWith('//')
  }

  if (!absoluteHttpUrl.test(value)) {
    return false
  }

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export type RegionLink = 'whatsapp' | 'signal'
const messagingHosts: Record<RegionLink, ReadonlySet<string>> = {
  whatsapp: new Set(['wa.me', 'www.wa.me', 'api.whatsapp.com', 'whatsapp.com', 'www.whatsapp.com']),
  signal: new Set(['signal.me', 'www.signal.me', 'signal.group']),
}

/** Complete, provider-owned app links. Preserve authored URLs; never build a phone-number prefix. */
export function isSafeMessagingUrl(value: unknown, provider: RegionLink): value is string {
  if (typeof value !== 'string' || value.length === 0 || hasUnsafeCharacters.test(value)) return false
  try {
    const url = new URL(value)
    if (url.username || url.password || url.port) return false
    if (url.protocol === (provider === 'whatsapp' ? 'whatsapp:' : 'sgnl:')) return true
    if (url.protocol !== 'https:') return false
    return messagingHosts[provider].has(url.hostname)
  } catch {
    return false
  }
}
