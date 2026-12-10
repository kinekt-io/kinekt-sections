/**
 * Progressive enhancement for the HD Engineering topic details card, shared by HD Engineering Allentown and
 * HD Cells Engineering Allentown.
 *
 * Without JavaScript every topic shows its details. With enhancement:
 * - the initially active topic opens and the details of inactive topics collapse;
 * - selecting a topic (click, or arrow/Home/End keys in the tablist) animates its details open and minimises them
 *   automatically after `autoCloseDelay` while the topic is in view;
 * - the countdown pauses while a mouse or pen hovers the topic itself and starts again when the pointer leaves;
 * - the More/Hide information toggle, focus inside the details, or a press inside the details is a deliberate choice
 *   that cancels the countdown for that topic until it is selected again.
 * Open and close animate height and opacity, and are instantaneous when reduced motion is requested.
 */

export const HD_ENGINEERING_TOPIC_AUTO_CLOSE_MS = 5000
const ANIMATION_MS = 280
const SELECTION_KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']

export interface HdEngineeringTopicDetailsOptions {
  /** Section root holding the topic toggles and details. */
  section: HTMLElement
  /** Element whose descendants' `hidden` changes mark topic panel activation. Defaults to `section`. */
  tabsRoot?: HTMLElement | null
  /** Tablist whose selections (re)open a topic's details. */
  tablist?: HTMLElement | null
  autoCloseDelay?: number
}

interface TopicDetailsState {
  toggle: HTMLButtonElement
  details: HTMLElement
  panel: HTMLElement | null
  topic: HTMLElement
  manual: boolean
  visible: boolean
  hovered: boolean
  expanded: boolean
  timer: number | undefined
  animation: Animation | undefined
}

const prefersReducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initializeHdEngineeringTopicDetails({ section, tabsRoot, tablist, autoCloseDelay = HD_ENGINEERING_TOPIC_AUTO_CLOSE_MS }: HdEngineeringTopicDetailsOptions) {
  const detailsById = new Map(Array.from(section.querySelectorAll<HTMLElement>('[data-hd-engineering-topic-details]')).map((details) => [details.id, details]))
  const states: TopicDetailsState[] = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-hd-engineering-topic-toggle]')).flatMap((toggle) => {
    const details = detailsById.get(toggle.getAttribute('aria-controls') ?? '')
    if (!details) return []
    return [{
      toggle,
      details,
      panel: toggle.closest<HTMLElement>('[data-hd-engineering-panel]'),
      topic: toggle.closest<HTMLElement>('[data-hd-engineering-topic]') ?? details,
      manual: false,
      visible: typeof IntersectionObserver !== 'function',
      hovered: false,
      expanded: true,
      timer: undefined,
      animation: undefined,
    }]
  })
  if (states.length === 0) return

  const isPanelActive = (state: TopicDetailsState) => !state.panel?.hidden

  const clearAnimation = (state: TopicDetailsState) => {
    state.animation?.cancel()
    state.animation = undefined
    state.details.style.removeProperty('height')
    state.details.style.removeProperty('opacity')
    state.details.style.removeProperty('overflow')
    state.details.style.removeProperty('margin-block-end')
  }

  const setExpanded = (state: TopicDetailsState, expanded: boolean, animate = true) => {
    state.toggle.setAttribute('aria-expanded', String(expanded))
    if (state.expanded === expanded && (state.animation || state.details.hidden !== expanded)) return
    state.expanded = expanded
    const { details } = state
    // The card gap collapses with the details, so the toggle settles without a final jump.
    const card = details.parentElement
    const gap = card ? Number.parseFloat(getComputedStyle(card).rowGap) || 0 : 0
    const closed = { height: '0px', opacity: 0, marginBlockEnd: `${-gap}px` }
    // Start from the current rendered state, so reversing a running animation does not jump.
    const computed = details.hidden ? undefined : getComputedStyle(details)
    const from = computed
      ? { height: `${details.getBoundingClientRect().height}px`, opacity: Number.parseFloat(computed.opacity) || 0, marginBlockEnd: computed.marginBlockEnd || '0px' }
      : closed
    clearAnimation(state)
    const canAnimate = animate && typeof details.animate === 'function' && !prefersReducedMotion() && isPanelActive(state)
    if (!canAnimate || (!expanded && from === closed)) {
      details.hidden = !expanded
      return
    }
    details.hidden = false
    const to = expanded ? { height: `${details.getBoundingClientRect().height}px`, opacity: 1, marginBlockEnd: '0px' } : closed
    details.style.overflow = 'hidden'
    const animation = details.animate([from, to], { duration: ANIMATION_MS, easing: 'ease-out', fill: 'both' })
    state.animation = animation
    animation.onfinish = () => {
      if (state.animation !== animation) return
      clearAnimation(state)
      details.hidden = !expanded
    }
  }

  const cancelAutoClose = (state: TopicDetailsState) => {
    if (state.timer === undefined) return
    window.clearTimeout(state.timer)
    state.timer = undefined
  }
  const countdownAllowed = (state: TopicDetailsState) => !state.manual && state.visible && !state.hovered && state.expanded && isPanelActive(state)
  const syncAutoClose = (state: TopicDetailsState) => {
    if (!countdownAllowed(state)) {
      cancelAutoClose(state)
      return
    }
    if (state.timer !== undefined) return
    state.timer = window.setTimeout(() => {
      state.timer = undefined
      if (!countdownAllowed(state) || state.details.contains(document.activeElement)) return
      setExpanded(state, false)
    }, autoCloseDelay)
  }

  /** A topic selection always reopens its details and restarts the automatic minimise. */
  const select = (state: TopicDetailsState | undefined) => {
    if (!state || !isPanelActive(state)) return
    state.manual = false
    setExpanded(state, true)
    cancelAutoClose(state)
    syncAutoClose(state)
  }
  const makeManual = (state: TopicDetailsState) => {
    state.manual = true
    cancelAutoClose(state)
  }
  const stateForPanel = (panel: Element | null | undefined) => states.find((state) => state.panel === panel)
  const activeState = () => states.find((state) => state.panel && isPanelActive(state))

  states.forEach((state) => {
    state.toggle.hidden = false
    // Inactive topics start minimised so selecting them opens their details with the reveal.
    setExpanded(state, isPanelActive(state), false)
    try {
      state.hovered = state.topic.matches(':hover')
    } catch {
      state.hovered = false
    }
    state.toggle.addEventListener('click', () => {
      makeManual(state)
      setExpanded(state, !state.expanded)
    })
    const keepDetailsOpen = () => {
      makeManual(state)
      setExpanded(state, true)
    }
    state.details.addEventListener('focusin', keepDetailsOpen)
    state.details.addEventListener('pointerdown', keepDetailsOpen)
    state.topic.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return
      state.hovered = true
      cancelAutoClose(state)
    })
    state.topic.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return
      state.hovered = false
      syncAutoClose(state)
    })
  })

  tablist?.addEventListener('click', (event) => {
    const tab = (event.target as Element | null)?.closest?.('[data-hd-engineering-tab]')
    const panelId = tab?.getAttribute('aria-controls')
    select(panelId ? stateForPanel(document.getElementById(panelId)) : activeState())
  })
  tablist?.addEventListener('keydown', (event) => {
    if (SELECTION_KEYS.includes(event.key)) select(activeState())
  })

  if (typeof IntersectionObserver === 'function') {
    const stateByTarget = new Map<Element, TopicDetailsState>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const state = stateByTarget.get(entry.target)
        if (!state) return
        state.visible = entry.isIntersecting
        syncAutoClose(state)
      })
    }, { threshold: 0.1 })
    states.forEach((state) => {
      const target = state.panel ?? state.topic
      stateByTarget.set(target, state)
      observer.observe(target)
    })
  } else {
    states.forEach(syncAutoClose)
  }

  new MutationObserver((records) => {
    records.forEach((record) => {
      const state = stateForPanel(record.target as Element)
      if (!state) return
      if (isPanelActive(state)) {
        select(state)
        return
      }
      // A deselected topic minimises quietly, ready to reveal again when it is next selected.
      cancelAutoClose(state)
      state.manual = false
      setExpanded(state, false, false)
    })
  }).observe(tabsRoot ?? section, { attributes: true, attributeFilter: ['hidden'], subtree: true })
}
