import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { initializeKinektInteractions } from '../dist/shared/interactions.js'
import { HD_ENGINEERING_TOPIC_AUTO_CLOSE_MS, initializeHdEngineeringTopicDetails } from '../dist/shared/hd-engineering-topic-details.js'

const DELAY = 40
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const topic = (index, hidden) => `
  <div id="t${index}-panel" role="tabpanel" data-hd-engineering-panel${hidden ? ' hidden' : ''}>
    <div data-hd-engineering-topic>
      <div data-hd-engineering-topic-card>
        <div id="t${index}-details" data-hd-engineering-topic-details><p>Details ${index}</p><a href="#x">Link ${index}</a></div>
        <button type="button" aria-expanded="true" aria-controls="t${index}-details" data-hd-engineering-topic-toggle hidden>More information</button>
      </div>
    </div>
  </div>`

// The DOM the sections hold once their own script has turned the topic buttons into tabs.
function installSection() {
  const window = new Window()
  // Reduced motion makes open/close instantaneous; the animated path is exercised in a real browser.
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  window.document.body.innerHTML = `
    <section data-kinekt-section>
      <div data-hd-engineering-tabs data-kinekt-tabs>
        <div role="tablist" data-hd-engineering-tablist>
          <button role="tab" id="t1-tab" aria-selected="true" aria-controls="t1-panel" tabindex="0" data-hd-engineering-tab>One</button>
          <button role="tab" id="t2-tab" aria-selected="false" aria-controls="t2-panel" tabindex="-1" data-hd-engineering-tab>Two</button>
        </div>
        ${topic(1, false)}
        ${topic(2, true)}
      </div>
    </section>`
  Object.assign(globalThis, {
    window,
    document: window.document,
    getComputedStyle: window.getComputedStyle.bind(window),
    MutationObserver: window.MutationObserver,
    IntersectionObserver: undefined,
    HTMLElement: window.HTMLElement,
    HTMLButtonElement: window.HTMLButtonElement,
    HTMLDetailsElement: window.HTMLDetailsElement,
    HTMLInputElement: window.HTMLInputElement,
    HTMLSelectElement: window.HTMLSelectElement,
  })
  const section = window.document.querySelector('section')
  const tabsRoot = section.querySelector('[data-hd-engineering-tabs]')
  const tablist = section.querySelector('[data-hd-engineering-tablist]')
  initializeKinektInteractions(section)
  initializeHdEngineeringTopicDetails({ section, tabsRoot, tablist, autoCloseDelay: DELAY })
  const $ = (selector) => window.document.querySelector(selector)
  const expanded = (index) => {
    const toggle = $(`[aria-controls="t${index}-details"]`)
    const open = toggle.getAttribute('aria-expanded') === 'true'
    assert.equal($(`#t${index}-details`).hidden, !open, `topic ${index} details visibility follows aria-expanded`)
    return open
  }
  const pointer = (type, pointerType) => {
    const event = new window.PointerEvent(type, { pointerType })
    $('#t1-panel [data-hd-engineering-topic]').dispatchEvent(event)
  }
  return { window, $, expanded, pointer }
}

test('topic details minimise after five seconds by default', () => {
  assert.equal(HD_ENGINEERING_TOPIC_AUTO_CLOSE_MS, 5000)
})

test('the active topic starts open, inactive topics start minimised, and toggles appear', { concurrency: false }, () => {
  const { $, expanded } = installSection()
  assert.equal(expanded(1), true)
  assert.equal(expanded(2), false)
  assert.equal($('[aria-controls="t1-details"]').hidden, false)
  assert.equal($('[aria-controls="t2-details"]').hidden, false)
})

test('the open topic minimises automatically after the delay', { concurrency: false }, async () => {
  const { expanded } = installSection()
  await wait(DELAY * 2)
  assert.equal(expanded(1), false)
})

test('selecting a topic reveals its details and minimises them again after the delay', { concurrency: false }, async () => {
  const { $, expanded } = installSection()
  $('#t2-tab').click()
  await wait(0)
  assert.equal(expanded(2), true)
  assert.equal(expanded(1), false, 'the deselected topic minimises')
  await wait(DELAY * 2)
  assert.equal(expanded(2), false)

  // Selecting the already active topic again reopens it.
  $('#t2-tab').click()
  await wait(0)
  assert.equal(expanded(2), true)
})

test('keyboard selection in the tablist reveals the newly selected topic', { concurrency: false }, async () => {
  const { window, $, expanded } = installSection()
  $('#t1-tab').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
  await wait(0)
  assert.equal($('#t2-panel').hidden, false)
  assert.equal(expanded(2), true)
})

test('mouse hover on the topic pauses the countdown and leaving restarts it', { concurrency: false }, async () => {
  const { expanded, pointer } = installSection()
  pointer('pointerenter', 'mouse')
  await wait(DELAY * 2)
  assert.equal(expanded(1), true, 'stays open while hovered')
  pointer('pointerleave', 'mouse')
  await wait(DELAY / 2)
  assert.equal(expanded(1), true, 'the full delay restarts after leaving')
  await wait(DELAY * 2)
  assert.equal(expanded(1), false)
})

test('touch contact does not pause the countdown', { concurrency: false }, async () => {
  const { expanded, pointer } = installSection()
  pointer('pointerenter', 'touch')
  await wait(DELAY * 2)
  assert.equal(expanded(1), false)
})

test('the toggle is a deliberate choice that the countdown respects until the topic is selected again', { concurrency: false }, async () => {
  const { $, expanded } = installSection()
  const toggle = $('[aria-controls="t1-details"]')
  toggle.click()
  assert.equal(expanded(1), false)
  toggle.click()
  assert.equal(expanded(1), true)
  await wait(DELAY * 2)
  assert.equal(expanded(1), true, 'a manual open persists')

  $('#t1-tab').click()
  await wait(DELAY * 2)
  assert.equal(expanded(1), false, 'selecting the topic restores the automatic minimise')
})

test('focus inside the details keeps them open', { concurrency: false }, async () => {
  const { $, expanded } = installSection()
  $('#t1-details a').focus()
  await wait(DELAY * 2)
  assert.equal(expanded(1), true)
})
