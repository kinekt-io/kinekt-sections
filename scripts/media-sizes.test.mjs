import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { mediaSizeHints, mediaSizes, mediaSrcset } from '../dist/shared/media.js'

const sources = [
  { url: '/api/media/file/card-480.avif', width: 480, height: 270 },
  { url: '/api/media/file/card-960.avif', width: 960, height: 540 },
]

test('srcset lists each rendition with its width descriptor', () => {
  assert.equal(mediaSrcset({ sources }), '/api/media/file/card-480.avif 480w, /api/media/file/card-960.avif 960w')
  assert.equal(mediaSrcset({ sources: [] }), undefined)
  assert.equal(mediaSrcset({}), undefined)
  assert.equal(mediaSrcset(undefined), undefined)
})

test('a sizes attribute is always emitted, so browsers do not assume full-viewport width by omission', () => {
  assert.equal(mediaSizes({ sources }), 'auto, 100vw')
  assert.equal(mediaSizes({ sources }, undefined, 'eager'), '100vw')
  assert.equal(mediaSizes({ sources }, mediaSizeHints.third), `auto, ${mediaSizeHints.third}`)
  assert.equal(mediaSizes({ sources }, mediaSizeHints.half, 'eager'), mediaSizeHints.half)
  assert.equal(mediaSizes({ sources }, 'auto, 40vw'), 'auto, 40vw')
  assert.equal(mediaSizes({ sources }, '  '), 'auto, 100vw')
})

test('content-supplied sizes text wins; a raw Payload rendition map is never rendered', () => {
  assert.equal(mediaSizes({ sources, sizes: '(min-width: 50rem) 30vw, 100vw' }, mediaSizeHints.half), '(min-width: 50rem) 30vw, 100vw')
  const renditionMap = { content480: { url: '/api/media/file/card-480.avif', width: 480, height: 270 } }
  assert.equal(mediaSizes({ sources, sizes: renditionMap }, mediaSizeHints.half, 'eager'), mediaSizeHints.half)
})

/**
 * Placements that may use the full-viewport default: full-bleed heroes, plus
 * placements whose slots have not been measured yet. Anything else must pass a
 * hint. Browsers without `sizes="auto"` otherwise load the widest rendition
 * into a small slot, and shrinking it that far makes edges and text jagged.
 */
const fullWidthPlacements = new Set([
  'hero-todos-santos.astro',
  'hero-trinity.astro',
  'thank-you-hero-allentown.astro',
  // Not measured yet.
  'case-header-allentown.astro',
  'compliance-detail-allentown.astro',
  'compliance-overview-allentown.astro',
  'compliance-text-allentown.astro',
  'steps-stage.astro',
])

test('media in a partial-width slot passes a sizes hint', () => {
  const source = new URL('../src/', import.meta.url)
  const missing = readdirSync(source, { recursive: true })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.astro') && !fullWidthPlacements.has(path.split('/').at(-1)))
    .filter((path) => (readFileSync(new URL(path, source), 'utf8').match(/<KinektMedia\b[^\n]*/g) ?? []).some((tag) => !/\ssizes=/.test(tag)))
  assert.deepEqual(missing, [])
})
