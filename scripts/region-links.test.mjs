import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ctaToProps, ctaGroupToProps } from '../dist/shared/payload.js'
import { isSafeMessagingUrl } from '../dist/urls.js'
import { betaFaqAllentownToProps } from '../dist/sections/faq/allentown/faq-allentown.payload.js'

test('missing regional destinations never reuse a stale per-button URL', () => {
  const stale = { label: 'Message on Signal', destinationType: 'region-link', regionLink: 'signal', href: 'https://wa.me/15555550123' }
  assert.equal(ctaToProps(stale, 'cta'), undefined)
  assert.equal(ctaToProps(stale, 'cta', { regionLinkHref: () => 'javascript:alert(1)' }), undefined)
  assert.equal(ctaToProps(stale, 'cta', { regionLinkHref: () => 'https://wa.me/15555550123' }), undefined)
})

test('an unavailable messaging button does not remove its ordinary sibling', () => {
  const group = ctaGroupToProps({ buttons: [
    { label: 'Message on WhatsApp', destinationType: 'region-link', regionLink: 'whatsapp', href: '/#' },
    { label: 'Read details', destinationType: 'url', href: '/details/', style: 'secondary' },
  ] }, 'actions')
  assert.deepEqual(group, { buttons: [{ label: 'Read details', href: '/details/', style: 'secondary' }], primary: { label: 'Read details', href: '/details/', style: 'secondary' }, secondary: undefined })
})

test('provider URL validation rejects cross-provider, hostile-host and unsafe scheme targets', () => {
  for (const url of ['https://wa.me.evil.example/1', 'https://wa.me@evil.example/1', '//wa.me/1', 'javascript:alert(1)', 'https://wa.me/1\n', 'https://signal.me/#p/+15555550123', 'sgnl://signal.me/#p/+15555550123']) assert.equal(isSafeMessagingUrl(url, 'whatsapp'), false, url)
  for (const url of ['https://wa.me/15555550123', 'https://api.whatsapp.com/send?phone=15555550123', 'whatsapp://send?phone=15555550123']) assert.equal(isSafeMessagingUrl(url, 'whatsapp'), true, url)
  for (const url of ['https://signal.me/#p/+15555550123', 'sgnl://signal.me/#p/+15555550123']) assert.equal(isSafeMessagingUrl(url, 'signal'), true, url)
})

test('generic manifest adapters omit unavailable regional controls without losing their section content', () => {
  const data = { intro: { heading: 'Keep this FAQ introduction' }, faqs: [], overviewCta: { cta: { label: 'Signal', destinationType: 'region-link', regionLink: 'signal', href: '/stale/' } }, callout: { intro: { heading: 'Keep this callout' }, ctaGroup: { buttons: [{ label: 'WhatsApp', destinationType: 'region-link', regionLink: 'whatsapp', href: '/stale/' }] } } }
  const props = betaFaqAllentownToProps(data)
  assert.equal(props.intro.heading, 'Keep this FAQ introduction')
  assert.equal(props.callout.intro.heading, 'Keep this callout')
  assert.equal(props.overviewCta.cta, undefined)
  assert.deepEqual(props.callout.ctaGroup.buttons, [])
})
