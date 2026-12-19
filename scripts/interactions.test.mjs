import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { initializeCarouselAutoplay, initializeKinektInteractions, initializeKinektReveals } from '../dist/shared/interactions.js'

function installDom(html) {
  const window = new Window()
  window.document.body.innerHTML = html
  Object.assign(globalThis, {
    document: window.document,
    HTMLElement: window.HTMLElement,
    HTMLButtonElement: window.HTMLButtonElement,
    HTMLDetailsElement: window.HTMLDetailsElement,
    HTMLInputElement: window.HTMLInputElement,
    HTMLSelectElement: window.HTMLSelectElement,
  })
  return window
}

test('single-open disclosures preserve native details semantics', { concurrency: false }, () => {
  const window = installDom(`
    <ul data-kinekt-disclosure-group>
      <li><details open data-kinekt-disclosure><summary>One</summary><p>First</p></details></li>
      <li><details data-kinekt-disclosure><summary>Two</summary><p>Second</p></details></li>
    </ul>
  `)
  initializeKinektInteractions()

  const disclosures = window.document.querySelectorAll('details')
  disclosures[1].open = true
  disclosures[1].dispatchEvent(new window.Event('toggle'))

  assert.equal(disclosures[0].open, false)
  assert.equal(disclosures[1].open, true)
})

test('tabs activate panels and support roving arrow-key navigation', { concurrency: false }, () => {
  const window = installDom(`
    <div data-kinekt-tabs>
      <div role="tablist">
        <button role="tab" aria-selected="true" aria-controls="one" tabindex="0">One</button>
        <button role="tab" aria-selected="false" aria-controls="two" tabindex="-1">Two</button>
      </div>
      <div id="one" role="tabpanel">First</div>
      <div id="two" role="tabpanel" hidden>Second</div>
    </div>
  `)
  initializeKinektInteractions()

  const tabs = window.document.querySelectorAll('[role="tab"]')
  const panels = window.document.querySelectorAll('[role="tabpanel"]')
  tabs[1].click()
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true')
  assert.equal(panels[0].hidden, true)
  assert.equal(panels[1].hidden, false)

  tabs[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
  assert.equal(tabs[0].getAttribute('aria-selected'), 'true')
  assert.equal(panels[0].hidden, false)
})

test('search grid keeps a client-side fallback when Pagefind is unavailable', { concurrency: false }, () => {
  const window = installDom(`n    <div data-kinekt-search-grid data-kinekt-pagefind-url="/missing-pagefind.js">
      <form data-kinekt-search-form><input data-kinekt-search-query><select data-kinekt-search-facet="type"><option value="">All</option><option value="Case">Case</option></select></form>
      <p data-kinekt-search-status></p>
      <ul data-kinekt-search-results>
        <li data-kinekt-search-item data-kinekt-search-text="battery case study" data-kinekt-search-type="Case"></li>
        <li data-kinekt-search-item data-kinekt-search-text="drone article" data-kinekt-search-type="Article"></li>
      </ul>
    </div>
  `)
  initializeKinektInteractions()

  const query = window.document.querySelector('[data-kinekt-search-query]')
  query.value = 'drone'
  query.dispatchEvent(new window.Event('input', { bubbles: true }))

  const items = window.document.querySelectorAll('[data-kinekt-search-item]')
  assert.equal(items[0].hidden, true)
  assert.equal(items[1].hidden, false)
  assert.equal(window.document.querySelector('[data-kinekt-search-status]').textContent, '1 result')
})

function installScrollSpy({ tops, height, innerHeight }) {
  const window = installDom(`
    <nav data-kinekt-scrollspy>
      <a href="#one" aria-current="true">One</a>
      <a href="#two">Two</a>
      <a href="#three">Three</a>
    </nav>
    <div id="one"></div><div id="two"></div><div id="three"></div>
  `)
  const listeners = []
  Object.assign(globalThis, {
    window: {
      innerHeight,
      addEventListener: (type, listener) => listeners.push({ type, listener }),
      matchMedia: () => ({ matches: true }),
    },
    requestAnimationFrame: (callback) => { callback(); return 0 },
  })
  const document = window.document
  const nav = document.querySelector('nav')
  const box = (top, height = 40) => ({ top, height, bottom: top + height, left: 0, right: 0 })
  nav.getClientRects = () => [box(0)]
  nav.getBoundingClientRect = () => box(0, 60)
  for (const id of Object.keys(tops)) document.getElementById(id).getBoundingClientRect = () => box(tops[id], height)
  const scrollTo = (offset) => {
    for (const id of Object.keys(tops)) tops[id] -= offset
    listeners.filter(({ type }) => type === 'scroll').forEach(({ listener }) => listener())
  }
  const current = () => Array.from(nav.querySelectorAll('a[aria-current="true"]'), (link) => link.textContent)

  initializeKinektInteractions()
  return { scrollTo, current }
}

function removeScrollSpy() {
  delete globalThis.window
  delete globalThis.requestAnimationFrame
}

test('scrollspy marks the next section link halfway down the space below its navigation', { concurrency: false }, () => {
  // 600px below the 60px navigation: a section takes over once its top is 300px below the navigation.
  const { scrollTo, current } = installScrollSpy({ tops: { one: 120, two: 720, three: 1320 }, height: 600, innerHeight: 660 })
  assert.deepEqual(current(), ['One'])

  scrollTo(355)
  assert.deepEqual(current(), ['One'])

  scrollTo(10)
  assert.deepEqual(current(), ['Two'])

  scrollTo(600)
  assert.deepEqual(current(), ['Three'])

  scrollTo(-10)
  assert.deepEqual(current(), ['Two'])

  scrollTo(-955)
  assert.deepEqual(current(), ['One'])
  removeScrollSpy()
})

test('scrollspy keeps a short section marked until half of it has scrolled past', { concurrency: false }, () => {
  // All three sections fit above the halfway point, with the first one aligned to the navigation as after following its link.
  const { scrollTo, current } = installScrollSpy({ tops: { one: 60, two: 160, three: 260 }, height: 100, innerHeight: 860 })
  assert.deepEqual(current(), ['One'])

  scrollTo(45)
  assert.deepEqual(current(), ['One'])

  scrollTo(55)
  assert.deepEqual(current(), ['Two'])

  scrollTo(100)
  assert.deepEqual(current(), ['Three'])
  removeScrollSpy()
})

test('reveals wait until they reach the middle of the viewport, or are fully visible when the page cannot scroll that far', { concurrency: false }, () => {
  const window = installDom(`<div data-kinekt-reveal id="path"></div><dl data-kinekt-reveal id="ratings"></dl><div data-kinekt-reveal id="last"></div>`)
  const observers = []
  globalThis.IntersectionObserver = class {
    constructor(callback, options) { this.callback = callback; this.options = options; this.observed = new Set(); observers.push(this) }
    observe(element) { this.observed.add(element) }
    unobserve(element) { this.observed.delete(element) }
  }
  const listeners = []
  globalThis.window = {
    innerHeight: 800,
    scrollY: 0,
    matchMedia: () => ({ matches: false }),
    addEventListener: (type, listener) => listeners.push({ type, listener }),
  }
  globalThis.requestAnimationFrame = (callback) => { callback(); return 0 }
  const document = window.document
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 })
  const tops = { path: 700, ratings: 1200, last: 1900 }
  const heights = { path: 6, ratings: 200, last: 40 }
  for (const id of Object.keys(tops)) {
    document.getElementById(id).getBoundingClientRect = () => ({ top: tops[id] - globalThis.window.scrollY, bottom: tops[id] + heights[id] - globalThis.window.scrollY })
  }
  const state = (id) => document.getElementById(id).getAttribute('data-kinekt-reveal-state')
  const scrollTo = (y) => {
    globalThis.window.scrollY = y
    listeners.filter(({ type }) => type === 'scroll').forEach(({ listener }) => listener())
  }

  initializeKinektReveals()
  initializeKinektReveals()
  assert.equal(observers.length, 1)
  assert.deepEqual(['path', 'ratings', 'last'].map(state), ['pending', 'pending', 'pending'])
  const observer = observers[0]

  // On screen but below the middle: still pending.
  observer.callback([{ target: document.getElementById('path'), isIntersecting: true }])
  assert.equal(state('path'), 'pending')

  // Its top reaches the middle (400): revealed and no longer observed.
  scrollTo(300)
  assert.equal(state('path'), 'revealed')
  assert.equal(observer.observed.has(document.getElementById('path')), false)

  // Ratings off screen never reveal from scrolling alone.
  assert.equal(state('ratings'), 'pending')
  observer.callback([{ target: document.getElementById('ratings'), isIntersecting: true }])
  scrollTo(820)
  assert.equal(state('ratings'), 'revealed')

  // The last element can only scroll up to 1900 - 1200 = 700, below the middle: it reveals once fully visible.
  observer.callback([{ target: document.getElementById('last'), isIntersecting: true }])
  scrollTo(1100)
  assert.equal(state('last'), 'pending')
  scrollTo(1150)
  assert.equal(state('last'), 'revealed')
  delete globalThis.window
  delete globalThis.requestAnimationFrame
  delete globalThis.IntersectionObserver
})

test('reveals keep their final appearance when the visitor prefers reduced motion', { concurrency: false }, () => {
  const window = installDom(`<div data-kinekt-reveal></div>`)
  globalThis.IntersectionObserver = class { observe() { throw new Error('should not observe') } }
  globalThis.window = { matchMedia: () => ({ matches: true }) }

  initializeKinektReveals()
  assert.equal(window.document.querySelector('[data-kinekt-reveal]').hasAttribute('data-kinekt-reveal-state'), false)
  delete globalThis.window
  delete globalThis.IntersectionObserver
})

test('carousel autoplay fills the current indicator, advances and wraps, and pauses while the visitor is in it', { concurrency: false }, () => {
  const window = installDom(`
    <div data-kinekt-carousel data-kinekt-carousel-autoplay="1000" data-kinekt-carousel-autoplay-media="(min-width: 50rem)">
      <p aria-live="polite"><span data-kinekt-carousel-status>Slide 1 of 3</span></p>
      <button data-kinekt-carousel-next>Next</button>
    </div>
  `)
  const frames = new Map()
  let nextFrame = 1
  globalThis.requestAnimationFrame = (callback) => { frames.set(nextFrame, callback); return nextFrame++ }
  globalThis.cancelAnimationFrame = (id) => frames.delete(id)
  const step = (now) => { const pending = [...frames.values()]; frames.clear(); pending.forEach((callback) => callback(now)) }
  let intersect
  globalThis.IntersectionObserver = class {
    constructor(callback) { intersect = callback }
    observe() {}
    disconnect() {}
  }
  globalThis.window = { matchMedia: (query) => ({ matches: query === '(min-width: 50rem)', addEventListener() {} }) }
  const selectListeners = []
  let selected = 0
  const select = (index) => { selected = index; selectListeners.forEach((listener) => listener()) }
  const api = {
    on: (type, listener) => { if (type === 'select') selectListeners.push(listener); return api },
    canScrollNext: () => selected < 2,
    scrollNext: () => select(selected + 1),
    scrollTo: (index) => select(index),
  }
  const document = window.document
  const carousel = document.querySelector('[data-kinekt-carousel]')
  const live = document.querySelector('[aria-live]')
  const progress = () => Number(carousel.style.getPropertyValue('--kinekt-carousel-autoplay-progress'))
  const controller = new AbortController()

  initializeCarouselAutoplay(carousel, api, document.querySelector('[data-kinekt-carousel-status]'), controller.signal)
  assert.equal(carousel.getAttribute('data-kinekt-carousel-autoplay-state'), 'paused')
  assert.equal(frames.size, 0)

  intersect([{ isIntersecting: true, intersectionRatio: 0.3 }])
  assert.equal(carousel.getAttribute('data-kinekt-carousel-autoplay-state'), 'paused')
  assert.equal(frames.size, 0)

  intersect([{ isIntersecting: true, intersectionRatio: 1 / 3 }])
  assert.equal(carousel.getAttribute('data-kinekt-carousel-autoplay-state'), 'running')
  assert.equal(live.getAttribute('aria-live'), 'off')
  step(0)
  step(500)
  assert.equal(progress(), 0.5)
  intersect([{ isIntersecting: true, intersectionRatio: 0.3 }])
  step(750)
  assert.equal(progress(), 0.5)
  assert.equal(selected, 0, 'does not advance while below one-third visibility')
  intersect([{ isIntersecting: true, intersectionRatio: 1 / 3 }])
  step(1000)
  step(1500)
  assert.equal(selected, 1)
  assert.equal(progress(), 0)

  carousel.dispatchEvent(new window.Event('focusin'))
  assert.equal(carousel.getAttribute('data-kinekt-carousel-autoplay-state'), 'paused')
  assert.equal(live.getAttribute('aria-live'), 'polite')
  assert.equal(frames.size, 0)
  carousel.dispatchEvent(new window.FocusEvent('focusout', { relatedTarget: null }))
  step(2000)
  step(3000)
  assert.equal(selected, 2)
  step(4000)
  assert.equal(selected, 0, 'wraps to the first slide after the last')

  controller.abort()
  assert.equal(carousel.hasAttribute('data-kinekt-carousel-autoplay-state'), false)
  assert.equal(frames.size, 0)
  delete globalThis.window
  delete globalThis.requestAnimationFrame
  delete globalThis.cancelAnimationFrame
  delete globalThis.IntersectionObserver
})
