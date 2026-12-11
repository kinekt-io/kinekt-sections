import assert from 'node:assert/strict'
import test from 'node:test'
import { ctaGroupToProps, ctaToProps, requireSharpSolidIcon } from '../dist/shared/payload.js'
import { ctaFields, ctaStyleField, isSharpSolidIconNameOrEmpty } from '../dist/shared/payload-fields.js'
import { ctaIconPaths } from '../dist/shared/cta-icons.js'
import { structuralSectionToProps } from '../dist/shared/structural-props.js'
import { betaProcessStoryAllentownToProps } from '../dist/sections/process-story/allentown/process-story-allentown.payload.js'
import { betaProductOptionsAllentownToProps } from '../dist/sections/product-options/allentown/product-options-allentown.payload.js'
import { appendCtaAnchor, isSafeCtaAnchor } from '../dist/shared/cta-anchor.js'
import { createManifestBlock, manifestToProps } from '../dist/shared/manifest-block.js'
import { isSafeCtaHref, isSafeWebUrl } from '../dist/urls.js'

test('manifest section labels omit lifecycle status while retaining legacy block slugs', () => {
  const block = createManifestBlock({
    slug: 'hero-allentown',
    title: 'Hero Allentown',
    status: 'beta',
    fields: {},
  })

  assert.equal(block.slug, 'beta-hero-allentown')
  assert.deepEqual(block.labels, {
    singular: 'Hero Allentown',
    plural: 'Hero Allentown blocks',
  })
})

test('invalid decorative icons preserve actionable CTAs and use a safe required-icon fallback', () => {
  for (const icon of ['not-a-real-fa-icon', 'fa-solid fa-bolt', ' ', 42, {}]) {
    assert.deepEqual(ctaToProps({ label: 'Contact us', destinationType: 'url', href: '/contact/', icon }, 'cta'), { label: 'Contact us', href: '/contact/' })
    assert.equal(requireSharpSolidIcon(icon, 'icon'), 'circle-question')
    assert.equal(ctaIconPaths(icon), undefined)
    assert.equal(typeof isSharpSolidIconNameOrEmpty(icon), 'string')
  }
})

test('brand icons are accepted and resolve to their actual SVG paths', () => {
  for (const icon of ['whatsapp', 'signal-messenger']) {
    assert.equal(isSharpSolidIconNameOrEmpty(icon), true)
    assert.equal(ctaToProps({ label: 'Contact us', destinationType: 'url', href: '/contact/', icon }, 'cta').icon, icon)
    assert.match(ctaIconPaths(icon).path, /^M/)
    assert.notEqual(ctaIconPaths(icon).path, ctaIconPaths('circle-question').path)
  }
})

function ctaField(name) {
  const field = ctaFields(['pages', 'articles']).find((candidate) => candidate.name === name)
  assert.ok(field)
  assert.equal(typeof field.validate, 'function')
  return field
}

function validate(field, value, siblingData) {
  return field.validate(value, { siblingData })
}

test('CTA groups omit empty primary and secondary values, including persisted defaults', () => {
  assert.equal(ctaGroupToProps(null, 'ctas'), undefined)
  assert.equal(ctaGroupToProps({
    primary: { destinationType: 'url', label: null, href: null, icon: null },
    secondary: { destinationType: 'url' },
  }, 'ctas'), undefined)
  assert.equal(ctaGroupToProps({
    primary: { destinationType: 'content', icon: 'arrow-right', label: null, page: null },
  }, 'ctas'), undefined)
})

test('CTA adapters retain complete URL and content destinations', () => {
  assert.deepEqual(
    ctaGroupToProps({ primary: { label: 'Browse products', destinationType: 'url', href: '/products', icon: null } }, 'ctas'),
    { primary: { label: 'Browse products', href: '/products' }, secondary: undefined },
  )

  const contentHrefCalls = []
  assert.deepEqual(
    ctaToProps(
      { label: 'Read the case study', destinationType: 'content', page: { relationTo: 'articles', value: 42 }, icon: null },
      'cta',
      { contentHref: (collection, id) => { contentHrefCalls.push([collection, id]); return `/articles/${id}` } },
    ),
    { label: 'Read the case study', href: '/articles/42' },
  )
  assert.deepEqual(contentHrefCalls, [['articles', '42']])
  assert.deepEqual(
    ctaToProps(
      { label: 'Read the page', destinationType: 'content', page: 42 },
      'cta',
      { contentHref: (collection, id) => `${collection}/${id}` },
    ),
    { label: 'Read the page', href: 'pages/42' },
  )
})

test('email and telephone CTAs save and retain their destinations and icons', () => {
  for (const [href, icon] of [
    ['mailto:person@example.test', 'envelope'],
    ['mailto:person+team@example.test?subject=Hello%20there', 'envelope'],
    ['tel:+123456789', 'phone'],
    ['tel:+1-234-56789;ext=42', 'phone'],
  ]) {
    const cta = { label: 'Contact our team', destinationType: 'url', href, icon }
    assert.equal(validate(ctaField('label'), cta.label, cta), true)
    assert.equal(validate(ctaField('href'), href, cta), true)
    assert.deepEqual(ctaGroupToProps({ primary: cta }, 'ctas').primary, { label: cta.label, href, icon })
    assert.equal(isSafeWebUrl(href), false)
  }
})

test('contact CTA validation rejects empty, malformed and unsafe destinations', () => {
  for (const href of [
    'mailto:', 'mailto:not-an-address', 'mailto:a@b@example.test',
    'mailto:person%0d%0a@example.test', 'mailto:person%5cname@example.test',
    'tel:', 'tel:not-a-number', 'tel:+123?redirect=https://example.test',
    'tel:+123#extension', 'tel:+123%0a456', 'mailto:person@example.test\\n',
    'javascript:alert(1)', 'data:text/html,example', 'file:///tmp/example', '//example.test',
  ]) {
    const cta = { label: 'Contact our team', destinationType: 'url', href }
    assert.equal(isSafeCtaHref(href), false)
    assert.equal(typeof validate(ctaField('href'), href, cta), 'string')
    assert.equal(ctaGroupToProps({ primary: cta }, 'ctas'), undefined)
  }
})

test('URL and Content CTAs accept queries, fragments and their browser-ordered combination', () => {
  for (const [suffix, expected] of [
    ['#insights', '/insights/?lang=uk#insights'],
    ['?mediaType=case', '/insights/?lang=uk&mediaType=case'],
    ['?mediaType=case#insights', '/insights/?lang=uk&mediaType=case#insights'],
    ['?subject=first&subject=second#insights', '/insights/?lang=uk&subject=first&subject=second#insights'],
  ]) {
    const url = { label: 'View insights', destinationType: 'url', href: suffix }
    assert.equal(validate(ctaField('href'), suffix, url), true)
    assert.deepEqual(ctaToProps(url, 'cta'), { label: url.label, href: suffix })
    const content = { label: 'View insights', destinationType: 'content', page: 'insights', anchor: suffix }
    assert.equal(validate(ctaField('anchor'), suffix, content), true)
    assert.deepEqual(ctaToProps(content, 'cta', { contentHref: () => '/insights/?lang=uk' }), { label: content.label, href: expected })
  }
  for (const href of ['/insights/?mediaType=case#insights', 'https://example.test/insights/?mediaType=case#insights']) {
    assert.deepEqual(ctaToProps({ label: 'View insights', href }, 'cta'), { label: 'View insights', href })
  }
})

test('Content query suffixes preserve existing fragments and supplied anchors replace them', () => {
  assert.equal(appendCtaAnchor('/insights/?lang=uk#previous', '?mediaType=case'), '/insights/?lang=uk&mediaType=case#previous')
  assert.equal(appendCtaAnchor('/insights/?lang=uk#previous', '?mediaType=case#insights'), '/insights/?lang=uk&mediaType=case#insights')
  assert.equal(appendCtaAnchor('/insights/?', '?mediaType=case'), '/insights/?mediaType=case')
  for (const suffix of ['?', '#', '??mediaType=case', '?mediaType=case#', '#insights?mediaType=case', '?q=raw space', '?q=bad\\value']) {
    assert.equal(isSafeCtaAnchor(suffix), false)
    assert.equal(isSafeCtaHref(suffix), false)
    assert.equal(appendCtaAnchor('/insights/', suffix), undefined)
  }
})

test('CTA group actions select reusable Forms available to the current Region', () => {
  const form = ctaFields(['pages', 'articles'], false, true).find((candidate) => candidate.name === 'form')
  assert.ok(form)
  assert.equal(form.relationTo, 'embeds')
  assert.equal(typeof form.validate, 'function')
  assert.equal(typeof form.filterOptions, 'function')
  assert.deepEqual(form.filterOptions({ data: { tenant: 'region-us' } }), {
    availableRegions: { in: ['region-us'] },
    embedType: { equals: 'form' },
  })

  assert.deepEqual(
    ctaToProps(
      { label: 'Book a call', destinationType: 'form', form: { id: 'form-1', embedCode: '<script src="https://js.hsforms.net/forms/embed/v2.js"></script>' } },
      'cta',
    ),
    { label: 'Book a call', form: '<script src="https://js.hsforms.net/forms/embed/v2.js"></script>' },
  )
  assert.equal(
    form.validate('form-1', { siblingData: { destinationType: 'form', label: 'Book a call' } }),
    true,
  )
  assert.equal(
    form.validate(null, { siblingData: { destinationType: 'form', label: 'Book a call' } }),
    'Select a form.',
  )
})

test('video embeds select reusable Video Embeds available to the current Region', () => {
  const block = createManifestBlock({
    slug: 'video-test',
    title: 'Video test',
    status: 'released',
    fields: {
      videoEmbedHtml: { kind: 'embedHtml', required: false, localized: true },
    },
  })
  const videoEmbed = block.fields.find((field) => field.name === 'videoEmbedHtml')

  assert.equal(videoEmbed.relationTo, 'embeds')
  assert.deepEqual(videoEmbed.filterOptions({ data: { tenant: 'region-ua' } }), {
    availableRegions: { in: ['region-ua'] },
    embedType: { equals: 'video' },
  })
  assert.deepEqual(
    manifestToProps({ videoEmbedHtml: { id: 'video-1', embedCode: '<iframe src=\"https://player.vimeo.com/video/1\"></iframe>' } }),
    { videoEmbedHtml: '<iframe src=\"https://player.vimeo.com/video/1\"></iframe>', contentWidth: 'standard' },
  )
})

test('CTA adapters accept query parameters before the anchor fragment', () => {
  assert.deepEqual(
    ctaToProps({ label: 'View models', destinationType: 'url', href: '#our-models' }, 'cta'),
    { label: 'View models', href: '#our-models' },
  )
  assert.equal(isSafeCtaAnchor('?mediaType=case#specifications'), true)
  assert.equal(isSafeCtaAnchor('#specifications?mediaType=case'), false)
  assert.deepEqual(
    ctaToProps(
      { label: 'Skip to specifications', destinationType: 'content', page: { relationTo: 'articles', value: 42 }, anchor: '?mediaType=case#specifications' },
      'cta',
      { contentHref: () => '/articles/example?lang=uk' },
    ),
    { label: 'Skip to specifications', href: '/articles/example?lang=uk&mediaType=case#specifications' },
  )
})

test('CTA adapters retain clear-base styles and the shared editor field exposes it', () => {
  assert.deepEqual(
    ctaToProps({ label: 'Read the technical guide', destinationType: 'url', href: '/guide', style: 'clear-base' }, 'cta'),
    { label: 'Read the technical guide', href: '/guide', style: 'clear-base' },
  )
  assert.deepEqual(
    ctaGroupToProps([{ label: 'Read the technical guide', destinationType: 'url', href: '/guide', style: 'clear-base' }], 'ctas'),
    { buttons: [{ label: 'Read the technical guide', href: '/guide', style: 'clear-base' }], primary: { label: 'Read the technical guide', href: '/guide', style: 'clear-base' }, secondary: undefined },
  )
  assert.ok(ctaStyleField().options.some(({ label, value }) => label === 'Clear base' && value === 'clear-base'))
})

test('CTA validators reject partial publish values while allowing an omitted CTA', () => {
  const label = ctaField('label')
  const href = ctaField('href')
  const page = ctaField('page')
  const icon = ctaField('icon')
  assert.deepEqual(page.relationTo, ['pages', 'articles'])

  assert.equal(typeof validate(label, 'Browse products', { destinationType: 'url' }), 'string')
  assert.equal(typeof validate(label, undefined, { destinationType: 'url', href: '/products' }), 'string')
  assert.equal(validate(label, 'Read more', { destinationType: 'content', page: { relationTo: 'articles', value: 42 } }), true)
  assert.equal(validate(page, 42, { destinationType: 'content', label: 'Read more' }), true)
  assert.equal(validate(href, '/products', { destinationType: 'url', label: 'Browse products' }), true)
  assert.equal(validate(href, '#our-models', { destinationType: 'url', label: 'Browse products' }), true)
  assert.equal(validate(icon, 'bolt'), true)
  assert.equal(validate(icon, 'shield-halved'), true)
})

test('optional CTA groups omit incomplete buttons without discarding their complete sibling', () => {
  const complete = { label: 'Browse services', href: '/services' }
  for (const partial of [
    { label: null, destinationType: null, href: '/contact' },
    { label: ' ', destinationType: 'url', href: '/contact' },
    { label: 'Contact us', destinationType: 'url', href: null },
    { label: 'Read more', destinationType: 'content', page: null },
    { label: 'Read more', destinationType: 'page', page: '' },
  ]) {
    assert.deepEqual(ctaGroupToProps({ primary: complete, secondary: partial }, 'ctas'), {
      primary: complete,
      secondary: undefined,
    })
    assert.deepEqual(ctaGroupToProps({ primary: partial, secondary: complete }, 'ctas'), {
      primary: undefined,
      secondary: complete,
    })
    assert.equal(ctaGroupToProps({ primary: partial, secondary: partial }, 'ctas'), undefined)
  }
})

test('recursive section conversion preserves content around incomplete nested CTAs', () => {
  const result = structuralSectionToProps({
    theme: 'light',
    intro: { heading: 'Compare service plans' },
    callout: {
      heading: 'Talk to a specialist',
      ctaGroup: {
        primaryButton: { label: 'Book a call', href: '/contact' },
        secondaryButton: { label: '', destinationType: null, href: '/services' },
      },
    },
    items: [
      { heading: 'Plan together', ctaGroup: { secondaryButton: { label: 'Read more', destinationType: 'page', page: null } } },
      { heading: 'Build together', ctaGroup: { secondaryButton: { destinationType: 'page' } } },
    ],
  })
  assert.equal(result.intro.heading, 'Compare service plans')
  assert.equal(result.callout.heading, 'Talk to a specialist')
  assert.deepEqual(result.callout.ctaGroup.primaryButton, { label: 'Book a call', href: '/contact' })
  assert.equal(result.callout.ctaGroup.secondaryButton, undefined)
  assert.equal(result.items[0].heading, 'Plan together')
  assert.equal(result.items[0].ctaGroup.secondaryButton, undefined)
  assert.equal(result.items[1].heading, 'Build together')
  assert.equal(result.items[1].ctaGroup.secondaryButton, undefined)
})

test('Process Story Allentown resolves CTA targets, styles and icons while dropping incomplete groups', () => {
  const contentHrefCalls = []
  const result = betaProcessStoryAllentownToProps({
    theme: 'light',
    intro: { heading: 'A controlled process' },
    introCtaGroup: [
      {
        label: 'Discuss your requirements',
        destinationType: 'content',
        page: { relationTo: 'pages', value: 7 },
        style: 'primary',
        icon: 'arrow-right',
      },
    ],
    items: [
      {
        label: 'Select',
        title: 'Choose the right cell technology',
        description: 'Reliable components support a repeatable battery platform.',
        ctaGroup: [
          { label: 'View selection criteria', destinationType: 'url', href: '/technology', style: 'secondary', icon: 'bolt' },
          { label: '', destinationType: 'url', href: '/contact', style: 'clear' },
        ],
      },
      {
        label: 'Validate',
        title: 'Test before deployment',
        description: 'Validation evidence confirms the battery will perform in the field.',
        ctaGroup: [{ label: '', destinationType: 'url', href: '/contact', style: 'primary' }],
      },
    ],
    listCtaGroup: [
      {
        label: 'Start an engineering conversation',
        destinationType: 'content',
        page: { relationTo: 'articles', value: 42 },
        style: 'clear',
        icon: 'arrow-right',
      },
      { label: '', destinationType: 'url', href: '/contact', style: 'primary' },
    ],
  }, {
    contentHref: (collection, id) => {
      contentHrefCalls.push([collection, id])
      return `/${collection}/${id}`
    },
  })

  assert.deepEqual(result.introCtaGroup, [{ label: 'Discuss your requirements', href: '/pages/7', style: 'primary', icon: 'arrow-right' }])
  assert.deepEqual(result.items[0].ctaGroup, [{ label: 'View selection criteria', href: '/technology', style: 'secondary', icon: 'bolt' }])
  assert.deepEqual(result.items[1].ctaGroup, [])
  assert.deepEqual(result.listCtaGroup, [{ label: 'Start an engineering conversation', href: '/articles/42', style: 'clear', icon: 'arrow-right' }])
  assert.deepEqual(contentHrefCalls, [['pages', '7'], ['articles', '42']])
})

test('optional CTA groups omit unsafe buttons while direct CTA conversion rejects unsafe URLs', () => {
  assert.throws(
    () => ctaToProps({ label: '', href: '/services' }, 'required'),
    /required\.label must be non-empty text/,
  )
  assert.equal(
    ctaGroupToProps({ primary: { label: 'Contact', href: 'javascript:alert(1)' } }, 'ctas'),
    undefined,
  )
  assert.throws(
    () => ctaToProps({ label: 'Contact', href: 'javascript:alert(1)' }, 'cta'),
    /cta\.href must be an HTTP\(S\) URL, root-relative URL, or anchor/,
  )
})

test('CTA adapters retain Sharp Solid names and reject malformed content references', () => {
  assert.deepEqual(
    ctaToProps({ label: 'Browse products', destinationType: 'url', href: '/products', icon: 'shield-halved' }, 'cta'),
    { label: 'Browse products', href: '/products', icon: 'shield-halved' },
  )
  assert.throws(
    () => ctaToProps({ label: 'Read more', destinationType: 'content', page: { relationTo: 'articles', value: { id: null } } }, 'cta'),
    /cta\.page\.value\.id must reference content/,
  )
  assert.throws(
    () => ctaToProps({ label: 'Read more', destinationType: 'content', page: { relationTo: '', value: 42 } }, 'cta'),
    /cta\.page\.relationTo must name a content collection/,
  )
})

test('Product Options retains published content links without dropping the section', () => {
  const publishedRoutes = new Map([['pages:intake', '/intake/']])
  const options = { contentHref: (collection, id) => publishedRoutes.get(`${collection}:${id}`) }
  const document = {
    theme: 'light',
    intro: { heading: 'Configure your system' },
    ctas: [
      { label: 'Book a call', destinationType: 'content', page: { relationTo: 'pages', value: { id: 'intake' } }, style: 'primary' },
      { label: 'Download specs', destinationType: 'url', href: '/specifications.pdf', style: 'clear' },
    ],
    options: [{
      title: 'Compact configuration',
      description: 'A smaller footprint for constrained installations.',
      image: { url: '/configuration.webp', alt: 'Compact configuration', width: 800, height: 600 },
    }],
  }

  const result = betaProductOptionsAllentownToProps(document, options)
  assert.deepEqual(result.ctas.buttons, [
    { label: 'Book a call', href: '/intake/', style: 'primary' },
    { label: 'Download specs', href: '/specifications.pdf', style: 'clear' },
  ])
  assert.throws(
    () => betaProductOptionsAllentownToProps(document, { contentHref: () => undefined }),
    /page is not available in this static build/,
  )
})
