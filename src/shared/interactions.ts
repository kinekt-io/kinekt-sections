import EmblaCarousel from 'embla-carousel'

interface PagefindData {
  url: string
  excerpt?: string
  plain_excerpt?: string
  meta?: Record<string, string>
}

interface PagefindResult {
  data: () => Promise<PagefindData>
}

interface PagefindModule {
  init: () => Promise<void> | void
  search: (query: string | null, options?: { filters?: Record<string, unknown> }) => Promise<{ results: PagefindResult[] }>
}

const pagefindModules = new Map<string, Promise<PagefindModule>>()

function once(element: Element, name: string) {
  const attribute = `data-kinekt-${name}-initialized`
  if (element.hasAttribute(attribute)) return false
  element.setAttribute(attribute, '')
  return true
}

function initializeDisclosureGroup(group: Element) {
  if (!once(group, 'disclosure-group')) return
  group.addEventListener('toggle', (event) => {
    const target = event.target
    if (!(target instanceof HTMLDetailsElement) || !target.open) return
    group.querySelectorAll<HTMLDetailsElement>('details[data-kinekt-disclosure][open]').forEach((details) => {
      if (details !== target) details.open = false
    })
  }, true)
}

function initializeTabs(tabsRoot: Element) {
  if (!once(tabsRoot, 'tabs')) return
  const tabs = Array.from(tabsRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const panels = Array.from(tabsRoot.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
  if (!tabs.length || tabs.length !== panels.length) return

  const activate = (index: number, focus = false) => {
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      panels[tabIndex].hidden = !active
    })
    if (focus) tabs[index].focus()
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index))
    tab.addEventListener('keydown', (event) => {
      const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1
          : 0
      if (event.key === 'Home') {
        event.preventDefault()
        activate(0, true)
      } else if (event.key === 'End') {
        event.preventDefault()
        activate(tabs.length - 1, true)
      } else if (direction) {
        event.preventDefault()
        activate((index + direction + tabs.length) % tabs.length, true)
      }
    })
  })
  activate(0)
}

/**
 * Marks the in-page link of the target being read below its (usually sticky)
 * navigation, and keeps that link visible when the navigation scrolls
 * horizontally. The next target takes over halfway down the space below the
 * navigation, but not before half of the previous target has scrolled past, so
 * following a link to a short target still marks that target.
 */
function initializeScrollSpy(nav: Element) {
  if (!(nav instanceof HTMLElement) || !once(nav, 'scrollspy')) return
  const entries = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
    .map((link) => {
      const id = decodeURIComponent(link.hash.slice(1))
      return { link, target: id ? document.getElementById(id) : null }
    })
    .filter((entry): entry is { link: HTMLAnchorElement; target: HTMLElement } => entry.target !== null)
  if (entries.length < 2) return

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let current = entries.findIndex(({ link }) => link.getAttribute('aria-current') === 'true')
  let frame = 0

  const reveal = (link: HTMLAnchorElement) => {
    if (nav.scrollWidth <= nav.clientWidth) return
    const navBox = nav.getBoundingClientRect()
    const linkBox = link.getBoundingClientRect()
    const overflowStart = linkBox.left - navBox.left
    const overflowEnd = linkBox.right - navBox.right
    const delta = overflowStart < 0 ? overflowStart : overflowEnd > 0 ? overflowEnd : 0
    if (delta) nav.scrollBy({ left: delta, behavior: reducedMotion?.matches ? 'auto' : 'smooth' })
  }

  const update = () => {
    frame = 0
    if (!nav.getClientRects().length) return
    const navEnd = nav.getBoundingClientRect().bottom
    const halfway = Math.max(0, window.innerHeight - navEnd) / 2
    let active = 0
    let previousHalf = 0
    entries.forEach(({ target }, index) => {
      const { top, height } = target.getBoundingClientRect()
      if (top <= navEnd + 1 + Math.min(halfway, previousHalf)) active = index
      previousHalf = height / 2
    })
    if (active === current) return
    current = active
    entries.forEach(({ link }, index) => {
      if (index === active) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
    reveal(entries[active].link)
  }
  const schedule = () => { frame ||= requestAnimationFrame(update) }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  update()
}

async function initializeCarousel(carousel: Element) {
  if (carousel.getAttribute('data-kinekt-carousel-static') === 'true' || !once(carousel, 'carousel')) return
  const viewport = carousel.querySelector<HTMLElement>('[data-kinekt-carousel-viewport]')
  const previous = carousel.querySelector<HTMLButtonElement>('[data-kinekt-carousel-previous]')
  const next = carousel.querySelector<HTMLButtonElement>('[data-kinekt-carousel-next]')
  const current = carousel.querySelector<HTMLElement>('[data-kinekt-carousel-current]')
  const total = carousel.querySelector<HTMLElement>('[data-kinekt-carousel-total]')
  const status = carousel.querySelector<HTMLElement>('[data-kinekt-carousel-status]')
  const dots = Array.from(carousel.querySelectorAll<HTMLButtonElement>('[data-kinekt-carousel-dot]'))
  if (!viewport || !next || !current || !total || !status) return

  const listeners = new AbortController()
  const loop = carousel.getAttribute('data-kinekt-carousel-loop') === 'true'
  const mediaQuery = carousel.getAttribute('data-kinekt-carousel-media')
  const media = mediaQuery ? window.matchMedia(mediaQuery) : undefined
  const api = EmblaCarousel(viewport, {
    align: 'start',
    watchDrag: (_emblaApi, event) => !(event instanceof MouseEvent),
    ...(mediaQuery ? { active: false, breakpoints: { [mediaQuery]: { active: true } } } : {}),
    ...(loop ? { loop: true } : { containScroll: 'trimSnaps' })
  })
  const update = () => {
    if (media) {
      const active = media.matches
      api.slideNodes().forEach((slide, index) => { slide.inert = active && index !== api.selectedScrollSnap() })
      if (active) carousel.setAttribute('aria-roledescription', 'carousel')
      else carousel.removeAttribute('aria-roledescription')
      if (!active) return
    }
    const selected = api.selectedScrollSnap()
    const count = api.scrollSnapList().length
    if (previous) previous.disabled = !api.canScrollPrev()
    next.disabled = !api.canScrollNext()
    current.textContent = String(selected + 1)
    total.textContent = String(count)
    dots.forEach((dot, index) => {
      if (index === selected) dot.setAttribute('aria-current', 'true')
      else dot.removeAttribute('aria-current')
    })
    status.textContent = `Slide ${selected + 1} of ${count}`
  }

  previous?.addEventListener('click', () => api.scrollPrev(), { signal: listeners.signal })
  next.addEventListener('click', () => api.scrollNext(), { signal: listeners.signal })
  dots.forEach((dot, index) => dot.addEventListener('click', () => api.scrollTo(index), { signal: listeners.signal }))
  carousel.addEventListener('kinekt:carousel-reinitialize', () => {
    listeners.abort()
    api.destroy()
    if (media) api.slideNodes().forEach((slide) => { slide.inert = false })
    carousel.removeAttribute('data-kinekt-carousel-initialized')
    if (carousel.getAttribute('data-kinekt-carousel-static') !== 'true') void initializeCarousel(carousel)
  }, { once: true, signal: listeners.signal })
  api.on('select', update).on('reInit', update)
  update()
  initializeCarouselAutoplay(carousel, api, status, listeners.signal)
}

/*
 * Opt-in autoplay: data-kinekt-carousel-autoplay="<milliseconds>" moves to the next slide (wrapping to the first) once
 * that time has run on the current slide, optionally only while data-kinekt-carousel-autoplay-media matches. The run is
 * exposed as --kinekt-carousel-autoplay-progress (0 to 1) so the current indicator can fill, and restarts whenever a
 * slide is selected, by autoplay or by the visitor. It pauses while a mouse or pen is over the carousel, while focus is
 * inside it, while less than a third of it is on screen and while the page is hidden. Reduced motion disables it; then
 * data-kinekt-carousel-autoplay-state is absent and indicators keep their ordinary current style.
 */
export function initializeCarouselAutoplay(carousel: Element, api: Pick<ReturnType<typeof EmblaCarousel>, "on" | "canScrollNext" | "scrollNext" | "scrollTo">, status: HTMLElement, signal: AbortSignal) {
  const delay = Number(carousel.getAttribute('data-kinekt-carousel-autoplay'))
  if (!(delay > 0) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const element = carousel as HTMLElement
  const mediaQuery = carousel.getAttribute('data-kinekt-carousel-autoplay-media')
  const media = mediaQuery ? window.matchMedia(mediaQuery) : undefined
  const live = status.closest<HTMLElement>('[aria-live]')
  const liveMode = live?.getAttribute('aria-live')
  let hovered = false
  let focused = false
  let visible = typeof IntersectionObserver === 'undefined'
  let progress = 0
  let last: number | undefined
  let frame = 0

  const setProgress = (value: number) => {
    progress = value
    element.style.setProperty('--kinekt-carousel-autoplay-progress', String(progress))
  }
  const tick = (now: number) => {
    if (last !== undefined) setProgress(Math.min(1, progress + (now - last) / delay))
    last = now
    if (progress >= 1) {
      if (api.canScrollNext()) api.scrollNext()
      else api.scrollTo(0)
      setProgress(0)
    }
    frame = requestAnimationFrame(tick)
  }
  const sync = () => {
    const enabled = !media || media.matches
    if (!enabled) {
      carousel.removeAttribute('data-kinekt-carousel-autoplay-state')
      setProgress(0)
    }
    const playing = enabled && visible && !hovered && !focused && !document.hidden
    if (enabled) carousel.setAttribute('data-kinekt-carousel-autoplay-state', playing ? 'running' : 'paused')
    // Automatic slide changes are not announced; the status speaks again once the visitor is in the carousel.
    if (live && liveMode) live.setAttribute('aria-live', playing ? 'off' : liveMode)
    if (playing && !frame) {
      last = undefined
      frame = requestAnimationFrame(tick)
    } else if (!playing && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  api.on('select', () => setProgress(0))
  carousel.addEventListener('pointerenter', (event) => { if ((event as PointerEvent).pointerType !== 'touch') { hovered = true; sync() } }, { signal })
  carousel.addEventListener('pointerleave', () => { hovered = false; sync() }, { signal })
  carousel.addEventListener('focusin', () => { focused = true; sync() }, { signal })
  carousel.addEventListener('focusout', (event) => { focused = carousel.contains((event as FocusEvent).relatedTarget as Node | null); sync() }, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  media?.addEventListener('change', sync, { signal })
  const observer = typeof IntersectionObserver === 'undefined'
    ? undefined
    : new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= 1 / 3; sync() }, { threshold: 1 / 3 })
  observer?.observe(carousel)
  signal.addEventListener('abort', () => {
    observer?.disconnect()
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    carousel.removeAttribute('data-kinekt-carousel-autoplay-state')
    element.style.removeProperty('--kinekt-carousel-autoplay-progress')
    if (live && liveMode) live.setAttribute('aria-live', liveMode)
  })
  setProgress(0)
  sync()
}

function selectedFacets(grid: Element) {
  return Array.from(grid.querySelectorAll<HTMLSelectElement>('[data-kinekt-search-facet]'))
    .map((control) => ({ name: control.dataset.kinektSearchFacet, value: control.value }))
    .filter((facet): facet is { name: string; value: string } => Boolean(facet.name && facet.value))
}

function updateFallbackGrid(grid: Element) {
  const query = grid.querySelector<HTMLInputElement>('[data-kinekt-search-query]')?.value.trim().toLowerCase() ?? ''
  const facets = selectedFacets(grid)
  const items = Array.from(grid.querySelectorAll<HTMLElement>('[data-kinekt-search-item]'))
  let count = 0
  items.forEach((item) => {
    const queryMatches = !query || (item.dataset.kinektSearchText ?? '').includes(query)
    const facetMatches = !facets.length || facets.some(({ name, value }) => {
      const key = `kinektSearch${name[0].toUpperCase()}${name.slice(1)}s`
      const values = (item.dataset[key] ?? item.dataset[`kinektSearch${name[0].toUpperCase()}${name.slice(1)}`] ?? '').split('|')
      return values.includes(value)
    })
    const visible = queryMatches && facetMatches
    item.hidden = !visible
    if (visible) count += 1
  })
  const status = grid.querySelector<HTMLElement>('[data-kinekt-search-status]')
  if (status) status.textContent = `${count} ${count === 1 ? 'result' : 'results'}`
}

function pagefindFilters(grid: Element) {
  const selected = selectedFacets(grid)
  const grouped = selected.reduce<Record<string, string[]>>((filters, { name, value }) => {
    filters[name] = [...(filters[name] ?? []), value]
    return filters
  }, {})
  const selectedFilter = Object.keys(grouped).length ? { any: grouped } : undefined
  const rawBase = grid.getAttribute('data-kinekt-pagefind-filters')
  let base: Record<string, unknown> | undefined
  try {
    base = rawBase ? JSON.parse(rawBase) as Record<string, unknown> : undefined
  } catch {
    base = undefined
  }
  if (!base) return selectedFilter
  if (!selectedFilter) return base
  return { all: [base, selectedFilter] }
}

async function loadPagefind(url: string) {
  let loaded = pagefindModules.get(url)
  if (!loaded) {
    // The Pagefind bundle location is a consumer runtime setting, not a package import.
    loaded = import(/* @vite-ignore */ url) as Promise<PagefindModule>
    pagefindModules.set(url, loaded)
  }
  const pagefind = await loaded
  await pagefind.init()
  return pagefind
}

function renderPagefindResults(grid: Element, results: PagefindData[]) {
  const list = grid.querySelector<HTMLElement>('[data-kinekt-search-results]')
  const status = grid.querySelector<HTMLElement>('[data-kinekt-search-status]')
  if (!list || !status) return
  const cards = results.map((result) => {
    const item = document.createElement('li')
    const article = document.createElement('article')
    const heading = document.createElement('h3')
    const link = document.createElement('a')
    const excerpt = document.createElement('p')
    link.href = result.url
    link.textContent = result.meta?.title || result.url
    heading.append(link)
    excerpt.textContent = result.plain_excerpt ?? result.excerpt?.replace(/<[^>]+>/g, '') ?? ''
    article.append(heading, excerpt)
    item.append(article)
    return item
  })
  list.replaceChildren(...cards)
  status.textContent = `${results.length} ${results.length === 1 ? 'result' : 'results'}`
}

function initializeSearchGrid(grid: Element) {
  if (!once(grid, 'search-grid')) return
  const form = grid.querySelector<HTMLFormElement>('[data-kinekt-search-form]')
  const query = grid.querySelector<HTMLInputElement>('[data-kinekt-search-query]')
  if (!form || !query) return
  const runSearch = async () => {
    try {
      const pagefind = await loadPagefind(grid.getAttribute('data-kinekt-pagefind-url') || '/pagefind/pagefind.js')
      const result = await pagefind.search(query.value.trim() || null, { filters: pagefindFilters(grid) })
      const data = await Promise.all(result.results.slice(0, 4).map((item) => item.data()))
      renderPagefindResults(grid, data)
    } catch {
      updateFallbackGrid(grid)
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    void runSearch()
  })
  query.addEventListener('input', () => updateFallbackGrid(grid))
  grid.querySelectorAll<HTMLSelectElement>('[data-kinekt-search-facet]').forEach((control) => {
    control.addEventListener('change', () => {
      updateFallbackGrid(grid)
      void runSearch()
    })
  })
  query.addEventListener('focus', () => {
    void loadPagefind(grid.getAttribute('data-kinekt-pagefind-url') || '/pagefind/pagefind.js').catch(() => undefined)
  }, { once: true })
  updateFallbackGrid(grid)
}

let revealObserver: IntersectionObserver | undefined
const visibleReveals = new Set<Element>()
let revealFrame = 0

function reveal(element: Element) {
  element.setAttribute('data-kinekt-reveal-state', 'revealed')
  visibleReveals.delete(element)
  revealObserver?.unobserve(element)
}

/*
 * A visible element reveals once its top reaches the middle of the viewport. An element the page can no longer scroll
 * that far up (near the end of the page) reveals as soon as it is fully visible instead, so it never stays hidden.
 */
function checkReveals() {
  revealFrame = 0
  const viewport = window.innerHeight
  const line = viewport / 2
  const remainingScroll = Math.max(0, document.documentElement.scrollHeight - viewport - window.scrollY)
  Array.from(visibleReveals).forEach((element) => {
    const box = element.getBoundingClientRect()
    if (box.top <= line || (box.top - remainingScroll > line && box.bottom <= viewport)) reveal(element)
  })
}

function scheduleRevealCheck() {
  revealFrame ||= requestAnimationFrame(checkReveals)
}

/*
 * Elements marked data-kinekt-reveal enter a "pending" state only once this script runs, and switch to "revealed" the
 * first time they are on screen and reach the middle of the viewport. Without IntersectionObserver, or when the visitor
 * prefers reduced motion, the state is never set and components render their final appearance, so no content depends
 * on this script.
 */
export function initializeKinektReveals(root: ParentNode = document) {
  if (typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleReveals.add(entry.target)
        else visibleReveals.delete(entry.target)
      })
      checkReveals()
    })
    window.addEventListener('scroll', scheduleRevealCheck, { passive: true })
    window.addEventListener('resize', scheduleRevealCheck, { passive: true })
  }
  root.querySelectorAll('[data-kinekt-reveal]').forEach((element) => {
    if (!once(element, 'reveal')) return
    element.setAttribute('data-kinekt-reveal-state', 'pending')
    revealObserver?.observe(element)
  })
}

export function initializeKinektInteractions(root: ParentNode = document) {
  initializeKinektReveals(root)
  root.querySelectorAll('[data-kinekt-disclosure-group]').forEach(initializeDisclosureGroup)
  root.querySelectorAll('[data-kinekt-tabs]').forEach(initializeTabs)
  root.querySelectorAll('[data-kinekt-scrollspy]').forEach(initializeScrollSpy)
  root.querySelectorAll('[data-kinekt-carousel]').forEach((carousel) => { void initializeCarousel(carousel) })
  root.querySelectorAll('[data-kinekt-search-grid]').forEach(initializeSearchGrid)
}
