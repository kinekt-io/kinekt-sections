import type { MediaSource } from './content.js'

type ResponsiveMedia = { sources?: MediaSource[]; sizes?: unknown }

/**
 * Layout hints for the `sizes` attribute. Each describes the widest rendered
 * slot at the fixed 90rem desktop content cap; narrower viewports scale with
 * the viewport. A hint only has to be an upper bound: an overestimate costs
 * bytes, an underestimate costs sharpness.
 */
export const mediaSizeHints = {
  /** Full-bleed or full-width media. */
  full: '100vw',
  /** Media spanning the content container. */
  content: '(min-width: 90rem) 1440px, 100vw',
  /** Media beside text in a two-column layout. */
  half: '(min-width: 90rem) 720px, (min-width: 50rem) 50vw, 100vw',
  /** Cards in a grid of three or more columns. */
  third: '(min-width: 90rem) 480px, (min-width: 50rem) 34vw, 100vw',
} as const

export const mediaSrcset = (media: ResponsiveMedia | null | undefined): string | undefined =>
  media?.sources?.length ? media.sources.map((source) => `${source.url} ${source.width}w`).join(', ') : undefined

/**
 * Resolves the `sizes` attribute for a responsive image source. Without it a
 * browser assumes the image spans the viewport and downloads a rendition
 * sized for full width, even for a small card.
 *
 * Content-supplied text wins over the placement's layout hint. Lazy images
 * add `auto`, so supporting browsers select from the rendered width and the
 * hint remains the fallback for the others.
 */
export const mediaSizes = (media: ResponsiveMedia | null | undefined, hint: string = mediaSizeHints.full, loading: 'eager' | 'lazy' = 'lazy'): string => {
  const supplied = typeof media?.sizes === 'string' ? media.sizes.trim() : ''
  if (supplied) return supplied
  const fallback = hint.trim() || mediaSizeHints.full
  return loading === 'lazy' && !/^auto\b/i.test(fallback) ? `auto, ${fallback}` : fallback
}
