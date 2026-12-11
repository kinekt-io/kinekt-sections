import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = path.join(root, 'src')
const sections = path.join(source, 'sections')
const targetSlug = process.argv[2]

async function manifestDirectories(directory, result = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory()) await manifestDirectories(filename, result)
    else if (entry.name === 'manifest.json') result.push(path.dirname(filename))
  }
  return result
}

function pascalCase(value) {
  return value.split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join('')
}

function labelFor(key) {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^./, (character) => character.toUpperCase())
}

const previewCopy = {
  headings: [
    'Energy systems built around real operating conditions',
    'Designed for the constraints that shape delivery',
    'Performance data teams can use with confidence',
  ],
  accents: ['System engineering', 'Built for the field', 'From cell to system'],
  descriptions: [
    'Clear technical information helps teams assess operating conditions, integration constraints and the next engineering decision.',
    'The system is configured around the duty cycle, environmental demands and evidence needed for a reliable release.',
    'Structured content keeps performance requirements, technical context and implementation choices easy to compare.',
  ],
  questions: [
    'Which operating conditions does this configuration support?',
    'How is the system validated before delivery?',
    'Can this solution be adapted to our application?',
  ],
  answers: [
    'The final specification is validated against the intended operating range, integration constraints and relevant safety requirements.',
    'Each build follows a documented test sequence with traceable measurements and an agreed acceptance threshold.',
    'Yes. The component contract supports configurable content while keeping the published markup and interaction model consistent.',
  ],
}

const sectionTokenRoles = [
  ['site-width', 'website-width'],
  ['content-width', 'content-width'],
  ['reading-width', 'width-m'],
  ['inline-space', 'section-gutter'],
  ['block-space', 'section-space-l'],
  ['gap', 'content-gap'],
  ['radius', 'radius-none'],
  ['border-width', 'border-width'],
  ['media-filter', 'media-filter'],
  ['intro-accent-gap', 'space-xxs'],
  ['intro-description-gap', 'space-m'],
  ['heading-1-size', 'h1'],
  ['heading-2-size', 'h2'],
  ['heading-3-size', 'h3'],
  ['heading-4-size', 'h4'],
  ['heading-5-size', 'h5'],
  ['heading-6-size', 'h6'],
  ['heading-font-family', 'heading-font-family'],
  ['heading-font-weight', 'heading-font-weight'],
  ['heading-line-height', 'heading-line-height'],
  ['heading-letter-spacing', 'heading-letter-spacing'],
  ['text-font-family', 'text-font-family'],
  ['text-font-weight', 'text-font-weight'],
  ['text-line-height', 'text-line-height'],
  ['text-letter-spacing', 'text-letter-spacing'],
  ['mono-font-family', 'mono-font-family'],
  ['text-xs-size', 'text-xs'],
  ['text-s-size', 'text-s'],
  ['text-m-size', 'text-m'],
  ['text-l-size', 'text-l'],
  ['text-xl-size', 'text-xl'],
  ['text-xxl-size', 'text-xxl'],
  ['carousel-gap', 'content-gap'],
  ['actions-gap', 'space-l'],
  ['actions-margin', 'section-space-xs'],
  ['button-height', 'input-height'],
  ['button-padding-block', 'space-s'],
  ['button-padding-inline', 'space-l'],
  ['button-radius', 'buttons-radius'],
  ['input-height', 'input-height'],
  ['editorial-gap', 'section-space-xxl'],
  ['card-padding', 'space-l'],
  ['header-to-content-gap', 'section-space-s'],
  ['table-offset', 'space-xl'],
]

const sectionColorRoles = ['canvas', 'surface', 'ink', 'muted', 'subtle', 'line', 'action', 'action-text', 'accent', 'action-icon']

function sectionTokenBridgeCss(block) {
  const tokenBlock = block.startsWith('beta-') ? block.slice(5) : block
  const declarations = [
    ...sectionTokenRoles.map(([role, token]) => `  --kiw--section-${role}: var(--kinekt-section-${role}, var(--kiw--${tokenBlock}-${role}, var(--${token})));`),
    ...sectionColorRoles.map((role) => `  --kiw--section-${role}: var(--kinekt-section-${role}, var(--kiw--${tokenBlock}-${role}));`),
  ].join('\n')

  return `<style is:global>\n.${block}[data-kinekt-section] {\n${declarations}\n}\n</style>`
}

const generatedComponentRules = {
  'beta-action-contact-allentown': `:where(.beta-action-contact-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-m); --kinekt-section-gap: var(--section-space-xl); }`,
  'beta-support-contact-allentown': `:where(.beta-support-contact-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-m); --kinekt-section-gap: var(--section-space-xl); }`,
  'beta-solution-list-allentown': `:where(.beta-solution-list-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-m); --kinekt-section-gap: var(--section-space-l); }`,
  'beta-comparison-overview-allentown': `:where(.beta-comparison-overview-allentown[data-kinekt-structural-section]) { --kinekt-section-content-width: var(--content-width); --kinekt-section-reading-width: var(--width-l); --kinekt-section-gap: var(--section-space-l); }
:where(.beta-comparison-overview-allentown[data-kinekt-structural-section]) .beta-comparison-overview-allentown__header { text-align: center; }
:where(.beta-comparison-overview-allentown[data-kinekt-structural-section]) .beta-comparison-overview-allentown__header-content { margin-inline: auto; }
:where(.beta-comparison-overview-allentown[data-kinekt-structural-section]) [class$='__table'] { margin-top: var(--kinekt-section-table-offset, var(--kiw--section-table-offset, var(--space-xl))); font-size: var(--text-m); }`,
  'beta-density-comparison-allentown': `:where(.beta-density-comparison-allentown[data-kinekt-structural-section]) { --kinekt-section-content-width: var(--content-width); --kinekt-section-reading-width: var(--width-l); --kinekt-section-gap: var(--section-space-l); }
:where(.beta-density-comparison-allentown[data-kinekt-structural-section]) .beta-density-comparison-allentown__header { text-align: center; }
:where(.beta-density-comparison-allentown[data-kinekt-structural-section]) .beta-density-comparison-allentown__header-content { margin-inline: auto; }
:where(.beta-density-comparison-allentown[data-kinekt-structural-section]) [class$='__table'] { margin-top: var(--kinekt-section-table-offset, var(--kiw--section-table-offset, var(--space-xl))); font-size: var(--text-m); }`,
  'beta-faq-allentown': `:where(.beta-faq-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-l); --kinekt-section-gap: var(--section-space-l); }
:where(.beta-faq-allentown[data-kinekt-structural-section]) .beta-faq-allentown__header { text-align: center; }
:where(.beta-faq-allentown[data-kinekt-structural-section]) .beta-faq-allentown__header-content { margin-inline: auto; }`,
  'beta-media-metrics-allentown': `:where(.beta-media-metrics-allentown[data-kinekt-structural-section]) { --kinekt-section-media-ratio: 4 / 5; --kinekt-section-gap: var(--section-space-xl); }`,
  'beta-form-section-allentown': `:where(.beta-form-section-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-m); --kinekt-section-gap: var(--section-space-l); }`,
  'beta-tabs-allentown': `:where(.beta-tabs-allentown[data-kinekt-structural-section]) { --kinekt-section-reading-width: var(--width-l); --kinekt-section-gap: var(--section-space-l); }`,
  'beta-featured-insights-allentown': `:where(.beta-featured-insights-allentown[data-kinekt-structural-section]) { --kinekt-section-card-columns: 3; --kinekt-section-card-min-width: var(--width-s); --kinekt-section-card-media-ratio: 3 / 2; --kinekt-section-gap: var(--section-space-xl); }
:where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; background: transparent; }
:where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources > li > article { padding: var(--section-space-s) 0; border-width: 0 0 var(--kinekt-component-border-width); background: transparent; }
:where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources > li:first-child > article { padding-top: 0; }
@media (min-width: 50rem) {
  :where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--section-space-l); }
  :where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources > li:first-child { grid-row: span 3; }
  :where(.beta-featured-insights-allentown[data-kinekt-structural-section]) .beta-featured-insights-allentown__insight-sources > li:first-child > article { gap: var(--space-xl); }
}`,
}

function generatedComponentStyle(block) {
  const rules = generatedComponentRules[block]
  return rules ? `<style is:global>\n${rules}\n</style>` : ''
}

function from(values, index) {
  return values[index % values.length]
}

function previewText(key, index = 0) {
  if (/question/i.test(key)) return from(previewCopy.questions, index)
  if (/answer/i.test(key)) return from(previewCopy.answers, index)
  if (/(heading|title|name)/i.test(key)) return from(previewCopy.headings, index)
  if (/(label|eyebrow|accent)/i.test(key)) return from(previewCopy.accents, index)
  if (/quote/i.test(key)) return '“Clear interfaces and honest constraints make complex technical work easier to act on.”'
  if (/(description|text|summary|body)/i.test(key)) return from(previewCopy.descriptions, index)
  return from(previewCopy.descriptions, index)
}

const manifestDirectoriesList = await manifestDirectories(source)
const manifests = new Map(await Promise.all(manifestDirectoriesList.map(async (directory) => {
  const manifest = JSON.parse(await readFile(path.join(directory, 'manifest.json'), 'utf8'))
  return [manifest.id, manifest]
})))

function expandComponentFields(fields, ancestors = []) {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => {
    if (!field.componentId) {
      return [key, field.fields
        ? { ...field, fields: expandComponentFields(field.fields, ancestors) }
        : field]
    }
    if (ancestors.includes(field.componentId)) throw new Error(`Circular component manifest reference: ${[...ancestors, field.componentId].join(' -> ')}`)
    const component = manifests.get(field.componentId)
    if (!component) throw new Error(`Missing reusable component manifest: ${field.componentId}`)
    return [key, {
      ...field,
      fields: expandComponentFields(component.fields, [...ancestors, field.componentId]),
    }]
  }))
}

function sampleField(field, key, depth = 0, index = 0) {
  const child = field.componentId ? manifests.get(field.componentId) : null
  const inline = field.fields ? { fields: field.fields } : null
  const content = child ?? inline
  const itemCount = Math.min(Math.max(field.minItems ?? 1, 3), field.maxItems ?? Infinity)
  if (field.kind === 'component' && content && depth < 4) return sampleContent(content, depth + 1, index)
  if (field.kind === 'componentList' && content && depth < 4) return Array.from({ length: itemCount }, (_, itemIndex) => sampleContent(content, depth + 1, itemIndex))
  if (field.kind === 'text' || field.kind === 'textarea' || field.kind === 'richText') return previewText(key, index)
  if (field.kind === 'select' || field.kind === 'theme') return field.options?.[0] ?? 'light'
  if (field.kind === 'media' || field.kind === 'video') return { url: `catalogue-asset:placeholder-1600x900.svg`, alt: 'Battery module and electrical interface', width: 1600, height: 900 }
  if (field.kind === 'mediaList') return Array.from({ length: Math.max(field.minItems ?? 1, 3) }, (_, itemIndex) => ({ url: `catalogue-asset:placeholder-1200x800.svg`, alt: from(['Battery enclosure on a workbench', 'Cell assembly detail', 'System integration test'], itemIndex), width: 1200, height: 800 }))
  if (field.kind === 'cta') return { label: 'Explore the specification', href: '#' }
  if (field.kind === 'ctaGroup') return { primary: { label: 'Talk to an expert', href: '#' }, secondary: { label: 'View technical details', href: '#' } }
  if (field.kind === 'formEmbed') return '<script src="https://js.hsforms.net/forms/embed/v2.js"></script>'
  if (field.kind === 'embedHtml') return '<iframe title="Video preview" src="https://player.vimeo.com/video/000000000" allowfullscreen></iframe>'
  if (field.kind === 'formModal') return { enabled: true, label: 'Start your enquiry', style: 'primary', icon: 'paper-plane' }
  if (field.kind === 'formReference') return { name: 'Project enquiry', description: 'A governed form reference for product, engineering and partnership enquiries.' }
  if (field.kind === 'faqReferenceList') return Array.from({ length: Math.max(field.minItems ?? 1, 3) }, (_, itemIndex) => ({
    question: from(['What documentation is available before integration?', 'How is a pack validated before delivery?', 'Can the system be adapted to a specific platform?'], itemIndex),
    answer: from(['Published documentation is reviewed against the intended operating profile and supplied with the relevant product records.', 'Each build follows a documented validation sequence with traceable measurements and acceptance criteria.', 'Yes. Engineering can configure the energy system around the platform, operating profile and programme constraints.'], itemIndex),
    reviewStatus: itemIndex === 1 ? 'approved' : 'needs-customer-verification',
  }))
  if (field.kind === 'insightSourceList') return Array.from({ length: Math.max(field.minItems ?? 1, 3) }, (_, itemIndex) => ({ title: from(['How system constraints shape battery design', 'Making validation data useful for integration teams', 'A practical guide to energy-storage specifications'], itemIndex), excerpt: from(previewCopy.descriptions, itemIndex), href: '#', publishedAt: `2026-10-${String(itemIndex + 1).padStart(2, '0')}`, image: { url: `catalogue-asset:placeholder-1200x800.svg`, alt: from(['Engineering team reviewing test data', 'Battery system integration', 'Technical documentation review'], itemIndex), width: 1200, height: 800 } }))
  if (field.kind === 'contentReferenceList') return Array.from({ length: Math.max(field.minItems ?? 1, 3) }, (_, itemIndex) => ({ title: from(['How system constraints shape battery design', 'Making validation data useful for integration teams', 'A practical guide to energy-storage specifications'], itemIndex), excerpt: from(previewCopy.descriptions, itemIndex), href: '#', featured: itemIndex === 0, image: { url: `catalogue-asset:placeholder-1200x800.svg`, alt: from(['Engineering team reviewing test data', 'Battery system integration', 'Technical documentation review'], itemIndex), width: 1200, height: 800 } }))
  if (field.kind === 'contentType') return 'articles'
  return Array.from({ length: Math.max(field.minItems ?? 1, 3) }, (_, itemIndex) => ({ title: from(previewCopy.headings, itemIndex), description: from(previewCopy.descriptions, itemIndex) }))
}

function caseStudiesPreview() {
  const studies = [
    {
      title: 'Remote inspection platform',
      description: 'A compact battery system was configured for repeated field deployment, reliable charging windows and straightforward service access.',
      results: [['Mission duration', '6.5 hours'], ['Charge cycles', '1,200+']],
      quote: '“The system data gave our engineering team a practical basis for planning each operating window.”',
      authorName: 'Mara Linden',
      authorRole: 'Programme lead',
    },
    {
      title: 'Autonomous material handling',
      description: 'The integration balanced peak power demand, thermal conditions and a mechanical envelope that could be serviced on site.',
      results: [['Peak output', '42 kW'], ['Operating range', '−10 to 45 °C']],
      quote: '“The technical choices were clear from the first review through to the final integration checks.”',
      authorName: 'Jonas Vermeer',
      authorRole: 'Engineering lead',
    },
    {
      title: 'Mobile energy unit',
      description: 'A modular pack combined predictable energy delivery with traceable test evidence for a changing operating profile.',
      results: [['System voltage', '400 V'], ['Available energy', '86 kWh']],
      quote: '“We could assess the trade-offs quickly because the specifications connected directly to the application.”',
      authorName: 'Ari Dijkstra',
      authorRole: 'Integration lead',
    },
    {
      title: 'Coastal monitoring network',
      description: 'The energy system was adapted for extended unattended operation, variable ambient temperatures and a tight maintenance cycle.',
      results: [['Service interval', '12 months'], ['Deployment sites', '18']],
      quote: '“The final configuration translates complex requirements into a system our operations team can maintain with confidence.”',
      authorName: 'Elena Vos',
      authorRole: 'Operations lead',
    },
  ]
  const avatars = [
    'case-study-quote-mara.webp',
    'case-study-quote-jonas.webp',
    'case-study-quote-ari.webp',
    'case-study-quote-elena.webp',
  ]
  const images = [
    { url: 'catalogue-asset:case-study-observatory.webp', alt: 'Observatory dome supporting a field energy system' },
    { url: 'catalogue-asset:case-study-towers.webp', alt: 'High-rise buildings in a dense urban district' },
    { url: 'catalogue-asset:case-study-buses.webp', alt: 'City buses parked in a depot' },
    { url: 'catalogue-asset:case-study-motorcycle.webp', alt: 'Motorcycle parked beside street signage' },
  ]



  return {
    theme: 'light',
    intro: {
      accentHeading: '/ Applied engineering',
      heading: 'Systems shaped by the work they do',
      description: 'A collection of fictional engineering scenarios showing how duty cycles, integration constraints and measurable outcomes inform the system design.',
    },
    sectionLabel: 'Field report',
    carousel: {
      items: studies.map((study, index) => ({
        logo: { url: `catalogue-asset:placeholder-180x48.svg`, alt: `Organisation ${index + 1} mark`, width: 180, height: 48 },
        title: study.title,
        description: study.description,
        image: { ...images[index], width: 680, height: 544 },
        results: study.results.map(([label, text]) => ({ label, value: { text } })),
        quote: {
          quote: study.quote,
          authorName: study.authorName,
          authorRole: study.authorRole,
          avatar: { url: `catalogue-asset:${avatars[index]}`, alt: 'Black-and-white placeholder portrait', width: 96, height: 96 },
        },
        cta: { cta: { label: 'Read the system brief', href: '#' } },
      })),
    },
    cta: { cta: { label: 'Browse field reports', href: '#' } },
  }
}

function heroPreview(manifest) {
  const hero = {
    'hero-allentown': {
      theme: 'dark',
      accentHeading: '/ Built for demanding systems',
      heading: 'Powering the next generation of electric mobility',
      description: 'A high-density battery platform for teams that need reliable performance, clear integration data and room to scale.',
      image: 'catalogue-asset:hero-allentown-buses.webp',
      alt: 'Electric buses in an urban mobility depot',
    },
    'hero-todos-santos': {
      theme: 'light',
      accentHeading: '/ Configurable by design',
      heading: 'Energy storage, made application-ready',
      description: 'Start from proven modules and configure the system around your application, operating environment and delivery plan.',
      image: 'catalogue-asset:hero-todos-santos-towers.webp',
      alt: 'Urban towers supplied by an integrated energy system',
      featureHeading: 'Designed for real-world operation',
      features: [
        { label: 'Voltage range', value: '24–800 V' },
        { label: 'Operating temperature', value: '−20 to 55 °C' },
        { label: 'Integration support', value: 'From prototype to production' },
      ],
    },
    'hero-trinity': {
      theme: 'dark',
      accentHeading: '/ High-density energy',
      heading: 'Engineered to keep critical systems moving',
      description: 'Battery systems for applications where performance, robustness and traceable engineering decisions are non-negotiable.',
      image: 'catalogue-asset:hero-trinity-street.webp',
      alt: 'Urban infrastructure operating in a field environment',
    },
  }[manifest.slug]

  if (!hero) return null
  const media = { url: hero.image, alt: hero.alt, width: 1600, height: 900 }
  return {
    theme: hero.theme,
    intro: { accentHeading: hero.accentHeading, heading: hero.heading, description: hero.description },
    ctas: { primary: { label: 'Talk to an expert', href: '#' }, secondary: { label: 'Explore the platform', href: '#' } },
    image: media,
    ...(manifest.slug !== 'hero-todos-santos' && { mobileImage: media }),
    ...('featureHeading' in hero && { featureHeading: hero.featureHeading, features: hero.features }),
  }
}

function proofMetricsPreview() {
  return {
    theme: 'light',
    intro: {
      accentHeading: 'Proof in practice',
      heading: 'Evidence that supports confident technical decisions',
      description: 'Use measurable proof points to connect the work, its operating context and its outcome.',
    },
    metrics: [
      { label: 'Validated process', value: { text: 'Documented from review through release.' } },
      { label: 'Clear inputs', value: { text: 'Requirements visible to every stakeholder.' } },
      { label: 'Measured outcomes', value: { text: 'Evidence ready for practical comparison.' } },
      { label: 'Direct support', value: { text: 'Expert guidance at each decision point.' } },
    ],
    media: {
      url: 'catalogue-asset:placeholder-1296x406.svg',
      alt: 'Abstract grayscale placeholder for proof media',
      width: 1296,
      height: 406,
    },
    callout: {
      label: 'Next step',
      intro: {
        heading: 'Turn evidence into a clear next decision',
        description: 'Review the relevant details with the people responsible for the next stage.',
      },
      cta: { cta: { label: 'Start a conversation', href: '#' } },
    },
  }
}

function sampleContent(manifest, depth = 0, index = 0) {
  const hero = depth === 0 && heroPreview(manifest)
  if (hero) return hero
  if (depth === 0 && manifest.slug === 'case-studies-allentown') return caseStudiesPreview()
  if (depth === 0 && manifest.slug === 'proof-metrics-allentown') return proofMetricsPreview()
  return Object.fromEntries(Object.entries(manifest.fields).map(([key, field]) => [key, sampleField(field, key, depth, index)]))
}

function previewFields(manifest, depth = 0) {
  return Object.fromEntries(Object.entries(manifest.fields).map(([key, field]) => {
    const child = field.componentId ? manifests.get(field.componentId) : null
    return [key, {
      kind: field.kind,
      ...(child && {
        id: child.id,
        role: child.role,
        ...(depth < 4 ? { fields: previewFields(child, depth + 1) } : {}),
      }),
    }]
  }))
}
async function materialize(filename, source, force = false) {
  try {
    const existing = await readFile(filename, 'utf8')
    const generatedPayload = filename.endsWith('.payload.ts')
      && (source.includes('structuralSectionToProps') || source.includes('@generated Homepage Problem Solution Payload contract'))
    if (!force && !generatedPayload && !existing.includes('@generated structural section')) return
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }
  await writeFile(filename, source)
}

for (const directory of await manifestDirectories(sections)) {
  const manifest = JSON.parse(await readFile(path.join(directory, 'manifest.json'), 'utf8'))
  if (targetSlug && manifest.slug !== targetSlug) continue

  manifest.fields = expandComponentFields(manifest.fields)
  if (['moq-lead-times-trinity', 'proof-metrics-allentown', 'proof-metrics-trinity'].includes(manifest.slug)) {
    // Clone expanded fields: shared atom fields are reused by other manifests.
    manifest.fields = structuredClone(manifest.fields)
    // Empty optional groups must remain saveable in Payload.
    manifest.fields.callout.fields.intro.required = false
    manifest.fields.callout.fields.intro.fields.heading.required = false
    if (manifest.slug === 'moq-lead-times-trinity') {
      manifest.fields.items.fields.label.fields.text.required = false
    }
    if (manifest.slug === 'proof-metrics-trinity') {
      const label = manifest.fields.items.fields.label
      label.fields.label.required = false
      label.fields.value.required = false
      label.fields.value.fields.text.required = false
    }
  }
  if (manifest.slug === 'tabs-allentown') {
    manifest.fields = structuredClone(manifest.fields)
    manifest.fields.tabs.fields.intro.fields.heading.required = false
  }
  const relativeAstro = path.relative(directory, path.join(source, 'shared', 'structural-section.astro')).split(path.sep).join('/')
  const relativeAdapter = path.relative(directory, path.join(source, 'shared', 'manifest-block.js')).split(path.sep).join('/')
  const importAstro = relativeAstro.startsWith('.') ? relativeAstro : `./${relativeAstro}`
  const importAdapter = relativeAdapter.startsWith('.') ? relativeAdapter : `./${relativeAdapter}`
  const importStructuralAdapter = importAdapter.replace('manifest-block.js', 'structural-props.js')
  const prefix = manifest.status === 'released' ? '' : 'beta-'
  const name = pascalCase(`${prefix}${manifest.slug}`)
  const base = manifest.slug
  const structuralAdapter = new Set([
    'solution-list-allentown',
    'process-story-allentown',
    'process-story-trinity',
    'comparison-overview-allentown',
    'density-comparison-allentown',
    'featured-insights-allentown',
    'battery-models-allentown',
    'steps-stage',
    'contact-channels-allentown',
    'moq-lead-times-allentown',
    'moq-lead-times-trinity',
    'proof-metrics-trinity',
    'tabs-allentown',
  ]).has(manifest.slug)
  const caseStudiesContract = manifest.slug === 'case-studies-allentown'
  const relatedContentContract = manifest.slug === 'related-content-allentown'
  const solutionListContract = manifest.slug === 'solution-list-allentown'
  const formSectionContract = manifest.slug === 'form-section-allentown'
  const homepageProblemSolutionAdapter = manifest.slug === 'homepage-problem-solution-allentown'
  const useCasesAdapter = manifest.slug === 'use-cases-allentown'
  const block = `${prefix}${manifest.slug}`
  const contentTypeOption = Object.values(manifest.fields).some((field) => field.kind === 'contentType')
    ? '; contentTypeOptions?: ReadonlyArray<{ label: string; value: CollectionSlug }>'
    : ''
  const previewContent = sampleContent(manifest)
  const fields = previewFields(manifest)
  const previewIntro = previewContent.intro ?? { accentHeading: 'Section overview', heading: manifest.title, description: 'A reusable content structure for technical decisions.' }
  const mediaMetricsTypes = `import type { Media, SectionIntro } from '../../../shared/content.js'
import type { BetaTheme } from '../../../shared/payload.js'
import type { SectionContentWidth } from '../../../shared/section-width.js'

export interface MediaMetric {
  label: string
  value: { text: string; icon?: string }
}

export interface MediaMetricsAllentownContent {
  contentWidth?: SectionContentWidth
  theme: BetaTheme
  intro: SectionIntro
  metrics: MediaMetric[]
  media?: Media | null
}

type DraftFields<T> = { [Field in keyof T]?: T[Field] | null }
type PayloadID = string | number

export interface PayloadMediaMetricsAllentownDocument extends DraftFields<Omit<MediaMetricsAllentownContent, 'intro' | 'metrics' | 'media'>> {
  blockType?: string
  intro?: { accentHeading?: string | null; heading?: string | null; description?: unknown } | null
  metrics?: Array<{ label?: string | null; value?: { text?: string | null; icon?: string | null } | null }> | null
  media?: (DraftFields<Media> & { id?: PayloadID }) | PayloadID | null
}
`
  const mediaMetricsPayload = `import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock } from '../../../shared/manifest-block.js'
import { richTextToHtml } from '../../../shared/rich-text.js'
import { mediaToProps, optionalSharpSolidIcon, optionalText, requireArray, requireObject, requireText, requireTheme, type PayloadAdapterOptions } from '../../../shared/payload.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'
import type { MediaMetricsAllentownContent, PayloadMediaMetricsAllentownDocument } from './${base}.types.js'

const manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const

export interface CreateMediaMetricsAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug }

export function createMediaMetricsAllentownBlock(options: CreateMediaMetricsAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function mediaMetricsAllentownToProps(data: PayloadMediaMetricsAllentownDocument, options: PayloadAdapterOptions = {}): MediaMetricsAllentownContent {
  const intro = requireObject(data.intro, 'intro')
  const media = data.media

  return {
    contentWidth: normalizeSectionContentWidth(data.contentWidth),
    theme: requireTheme(data.theme),
    intro: {
      accentHeading: optionalText(intro.accentHeading, 'intro.accentHeading'),
      heading: requireText(intro.heading, 'intro.heading'),
      ...(intro.description ? { description: { html: richTextToHtml(intro.description, 'intro.description') } } : {}),
    },
    metrics: requireArray(data.metrics, 'metrics').map((item, index) => {
      const metric = requireObject(item, 'metrics[' + index + ']')
      const value = requireObject(metric.value, 'metrics[' + index + '].value')
      const icon = optionalSharpSolidIcon(value.icon, 'metrics[' + index + '].value.icon')

      return {
        label: requireText(metric.label, 'metrics[' + index + '].label'),
        value: {
          text: requireText(value.text, 'metrics[' + index + '].value.text'),
          ...(icon ? { icon } : {}),
        },
      }
    }),
    ...(media === undefined ? {} : { media: media === null ? null : mediaToProps(media, 'media', options) }),
  }
}
`
  const catalogueAssetResolver = `const catalogueBase = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : \`\${import.meta.env.BASE_URL}/\`

function resolveCatalogueAssets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(resolveCatalogueAssets)
  if (!value || typeof value !== 'object') return value
  const record = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveCatalogueAssets(item)]))
  if (typeof record.url === 'string' && record.url.startsWith('catalogue-asset:')) {
    record.url = \`\${catalogueBase}placeholders/\${record.url.slice('catalogue-asset:'.length)}\`
  }
  return record
}`
  const mediaMetricsPreview = `---
import MediaMetricsAllentown from './${base}.astro'

const rawContent = {
  intro: {
    accentHeading: '/ Production base',
    heading: 'Built to scale from the Netherlands',
    description: 'Tulip’s production facilities in the Netherlands are set up to turn validated battery designs into repeatable, scalable production. From controlled assembly and testing to traceable production records, the focus is on delivering consistent quality as customer programs grow.'
  },
  metrics: [
    { label: 'Units / month capacity', value: { text: 'XX,000+' } },
    { label: 'Packs / year potential', value: { text: 'XX M' } },
    { label: 'Individual pack testing', value: { text: '100%' } },
    { label: 'Qualified suppliers', value: { text: 'XXX+' } }
  ],
  media: {
    url: 'catalogue-asset:placeholder-688x406.svg',
    alt: 'Battery pack production line in the Netherlands',
    width: 688,
    height: 406
  }
}
${catalogueAssetResolver}

const content = resolveCatalogueAssets(rawContent) as typeof rawContent
---
<MediaMetricsAllentown theme="semi-light" {...content} />
`
  const previewCtas = previewContent.ctas ?? previewContent.ctaGroup
  const previewMedia = previewContent.media
  const caseStudiesTypes = `/** Renderer projection types for the article-driven Case Studies contract. */\nexport type { CaseStudiesAllentownContent, CaseStudiesArticleTypeOption, CaseStudiesSelectionMode, CaseStudyCtaIcon, CaseStudyResult, CaseStudySlide, PayloadCaseStudiesAllentownDocument } from './case-studies-allentown.contract.js'\n`
  const caseStudiesPayload = `/** Payload entrypoint for the article-driven Case Studies contract. Consumers MUST package this conditional export with the matching .types export. The CMS request path hydrates carousel.items from selected published, Region-scoped articles and resolves canonical article links before calling the adapter. */\nexport { caseStudiesAllentownToProps, createCaseStudiesAllentownBlock } from './case-studies-allentown.contract.js'\nexport type { CaseStudiesAllentownAdapterOptions, CaseStudiesArticleTypeOption, CaseStudiesSelectionMode, CreateCaseStudiesAllentownBlockOptions } from './case-studies-allentown.contract.js'\n`
  const relatedContentTypes = `/** Renderer projection types for the Article-driven Related Content contract. */\nexport type { BetaRelatedContentAllentownContent, PayloadBetaRelatedContentAllentownDocument, RelatedContentCard, RelatedContentSelectionMode } from './related-content-allentown.contract.js'\n`
  const relatedContentPayload = `/** Related selection extends the existing expanded manifest schema. */\nimport type { Block, CollectionSlug } from 'payload'\nimport { createManifestBlock } from '${importAdapter}'\nimport { withRelatedContentSelection } from './related-content-allentown.contract.js'\nexport { betaRelatedContentAllentownToProps } from './related-content-allentown.contract.js'\nexport type { RelatedContentSelectionMode } from './related-content-allentown.contract.js'\n\nconst manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const\n\nexport interface CreateBetaRelatedContentAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }\n\nexport function createBetaRelatedContentAllentownBlock(options: CreateBetaRelatedContentAllentownBlockOptions = {}): Block {\n  return withRelatedContentSelection(createManifestBlock(manifest, options))\n}\n`
  const articleDrivenTypes = relatedContentContract ? relatedContentTypes : caseStudiesTypes
  const articleDrivenPayload = relatedContentContract ? relatedContentPayload : caseStudiesPayload
  const solutionListTypes = `// Solution List native Payload contract type entrypoint.\nexport type { PayloadSolutionListAllentownDocument, SolutionListAllentownContent, SolutionListAllentownItem } from './solution-list-allentown.contract.js'\n`
  const solutionListPayload = `// Solution List native Payload contract entrypoint.\nexport { createSolutionListAllentownBlock, solutionListAllentownToProps } from './solution-list-allentown.contract.js'\nexport type { CreateSolutionListAllentownBlockOptions, PayloadSolutionListAllentownDocument, SolutionListAllentownAdapterOptions, SolutionListAllentownContent, SolutionListAllentownItem } from './solution-list-allentown.contract.js'\n`
  const formSectionTypes = `// Form Section native Payload contract type entrypoint.\nexport type { BetaFormSectionAllentownContent, ContactMethod, ContactMethodIcon, FormSectionAction, FormSectionDisplayMode, FormSectionModalTrigger, FormSectionImageAspectRatio, FormSectionImagePosition, PayloadBetaFormSectionAllentownDocument } from './form-section-allentown.contract.js'\n`
  const useCasesTypes = `import type { CtaGroup, RichText, SectionIntro } from '../../../shared/content.js'
import type { BetaTheme } from '../../../shared/payload.js'
import type { SectionContentWidth } from '../../../shared/section-width.js'

export interface UseCasesAllentownItem {
  title: string
  icon?: string
  description: RichText
  ctaGroup?: CtaGroup
}

export interface BetaUseCasesAllentownContent {
  contentWidth?: SectionContentWidth
  theme: BetaTheme
  intro: SectionIntro
  advantageHeading: string
  items: UseCasesAllentownItem[]
  ctaGroup?: CtaGroup
}

type DraftFields<T> = { [Field in keyof T]?: T[Field] | null }

export interface PayloadBetaUseCasesAllentownDocument extends DraftFields<Omit<BetaUseCasesAllentownContent, 'intro' | 'items' | 'ctaGroup'>> {
  blockType?: string
  intro?: { accentHeading?: string | null; heading?: string | null; description?: unknown } | null
  items?: Array<{ title?: string | null; icon?: string | null; description?: unknown; ctaGroup?: unknown } | null> | null
  ctaGroup?: unknown
}
`
  const useCasesPayload = `// @generated Use Cases Payload contract from the manifest.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock } from '${importAdapter}'
import { ctaGroupToProps, optionalSharpSolidIcon, optionalText, requireArray, requireObject, requireText, requireTheme, type PayloadAdapterOptions } from '../../../shared/payload.js'
import { richTextToHtml } from '../../../shared/rich-text.js'
import type { ${name}Content, Payload${name}Document, UseCasesAllentownItem } from './${base}.types.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'

const manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const

export interface Create${name}BlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function create${name}Block(options: Create${name}BlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

const introToProps = (value: unknown): ${name}Content['intro'] => {
  const intro = requireObject(value, 'intro')
  return {
    accentHeading: optionalText(intro.accentHeading, 'intro.accentHeading'),
    heading: requireText(intro.heading, 'intro.heading'),
    ...(intro.description ? { description: { html: richTextToHtml(intro.description, 'intro.description') } } : {}),
  }
}

const itemToProps = (value: unknown, index: number, options: PayloadAdapterOptions): UseCasesAllentownItem => {
  const item = requireObject(value, 'items[' + index + ']')
  const icon = optionalSharpSolidIcon(item.icon, 'items[' + index + '].icon')
  const ctaGroup = ctaGroupToProps(item.ctaGroup, 'items[' + index + '].ctaGroup', options)
  return {
    title: requireText(item.title, 'items[' + index + '].title'),
    ...(icon ? { icon } : {}),
    description: { html: richTextToHtml(item.description, 'items[' + index + '].description') },
    ...(ctaGroup ? { ctaGroup } : {}),
  }
}

export function ${name[0].toLowerCase() + name.slice(1)}ToProps(data: Payload${name}Document, options: PayloadAdapterOptions = {}): ${name}Content {
  const ctaGroup = ctaGroupToProps(data.ctaGroup, 'ctaGroup', options)
  return {
    contentWidth: normalizeSectionContentWidth(data.contentWidth),
    theme: requireTheme(data.theme),
    intro: introToProps(data.intro),
    advantageHeading: requireText(data.advantageHeading, 'advantageHeading'),
    items: requireArray(data.items, 'items').map((item, index) => itemToProps(item, index, options)),
    ...(ctaGroup ? { ctaGroup } : {}),
  }
}
`
  const homepageProblemSolutionPayload = `// @generated Homepage Problem Solution Payload contract from the manifest.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock } from '${importAdapter}'
import { ctaGroupToProps, optionalText, requireArray, requireObject, requireSharpSolidIcon, requireText, type PayloadAdapterOptions } from '../../../shared/payload.js'
import { richTextToHtml } from '../../../shared/rich-text.js'
import type { ${name}Content, Payload${name}Document } from './${base}.types.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'

const manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const

export interface Create${name}BlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function create${name}Block(options: Create${name}BlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

const intro = (value: unknown, field: string): Record<string, unknown> => {
  const content = requireObject(value, field)
  return {
    heading: requireText(content.heading, \`\${field}.heading\`),
    ...(optionalText(content.accentHeading, \`\${field}.accentHeading\`) ? { accentHeading: optionalText(content.accentHeading, \`\${field}.accentHeading\`) } : {}),
    ...(content.description ? { description: { html: richTextToHtml(content.description, \`\${field}.description\`) } } : {}),
  }
}

const items = (value: unknown, field: string): Record<string, unknown>[] =>
  requireArray(value, field).map((item, index) => {
    const content = requireObject(item, \`\${field}[\${index}]\`)
    return {
      icon: requireSharpSolidIcon(content.icon, \`\${field}[\${index}].icon\`),
      title: requireText(content.title, \`\${field}[\${index}].title\`),
      description: { html: richTextToHtml(content.description, \`\${field}[\${index}].description\`) },
    }
  })

export function ${name[0].toLowerCase() + name.slice(1)}ToProps(data: Payload${name}Document, options: PayloadAdapterOptions = {}): ${name}Content {
  const block = requireObject(data, 'homepageProblemSolution')
  const ctaGroup = ctaGroupToProps(block.solutionCtaGroup, 'solutionCtaGroup', options)

  return {
    contentWidth: normalizeSectionContentWidth(data.contentWidth),
    theme: 'dark',
    problemRangeLabel: optionalText(block.problemRangeLabel, 'problemRangeLabel'),
    solutionRangeLabel: optionalText(block.solutionRangeLabel, 'solutionRangeLabel'),
    solutionRangeValue: optionalText(block.solutionRangeValue, 'solutionRangeValue'),
    problemIntro: intro(block.problemIntro, 'problemIntro'),
    problemItems: items(block.problemItems, 'problemItems'),
    solutionIntro: intro(block.solutionIntro, 'solutionIntro'),
    solutionSteps: items(block.solutionSteps, 'solutionSteps'),
    ...(ctaGroup ? {
      solutionCtaGroup: {
        ...(ctaGroup.primary ? { primaryButton: ctaGroup.primary } : {}),
        ...(ctaGroup.secondary ? { secondaryButton: ctaGroup.secondary } : {}),
      },
    } : {}),
  }
}
`

  await materialize(path.join(directory, `${base}.astro`), `---\n// @generated structural section — source manifest remains the contract.\nimport StructuralSection from '${importAstro}'\n\nconst props = Astro.props\nconst fields = ${JSON.stringify(fields, null, 2)}\n---\n<StructuralSection block=${JSON.stringify(block)} fields={fields} {...props} />\n${sectionTokenBridgeCss(block)}\n${generatedComponentStyle(block)}\n`)
  await materialize(path.join(directory, `${base}.types.ts`), manifest.slug === 'media-metrics-allentown'
    ? mediaMetricsTypes
    : caseStudiesContract || relatedContentContract
      ? articleDrivenTypes
      : solutionListContract
        ? solutionListTypes
        : formSectionContract
          ? formSectionTypes
          : useCasesAdapter
            ? useCasesTypes
            : `// @generated structural section — source manifest remains the contract.\nimport type { SectionContentWidth } from '../../../shared/section-width.js'\nexport type ${name}Content = Record<string, unknown> & { contentWidth?: SectionContentWidth }\nexport type Payload${name}Document = ${name}Content & { id?: string }\n`, manifest.slug === 'media-metrics-allentown' || solutionListContract || formSectionContract || useCasesAdapter)
  await materialize(path.join(directory, `${base}.payload.ts`), manifest.slug === 'media-metrics-allentown'
    ? mediaMetricsPayload
    : caseStudiesContract || relatedContentContract
      ? articleDrivenPayload
      : solutionListContract
        ? solutionListPayload
        : homepageProblemSolutionAdapter
          ? homepageProblemSolutionPayload
          : useCasesAdapter
            ? useCasesPayload
            : structuralAdapter
          ? `import type { Block, CollectionSlug } from 'payload'\nimport { createManifestBlock } from '${importAdapter}'\nimport { structuralSectionToProps } from '${importStructuralAdapter}'\nimport type { PayloadAdapterOptions } from '../../../shared/payload.js'\nimport type { ${name}Content, Payload${name}Document } from './${base}.types.js'\n\nconst manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const\n\nexport interface Create${name}BlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[]${contentTypeOption} }\n\nexport function create${name}Block(options: Create${name}BlockOptions = {}): Block {\n  return createManifestBlock(manifest, options)\n}\n\nexport function ${name[0].toLowerCase() + name.slice(1)}ToProps(data: Payload${name}Document, options: PayloadAdapterOptions = {}): ${name}Content {\n  return structuralSectionToProps(data, options)\n}\n`
          : `// @generated structural section — source manifest remains the contract.\nimport type { Block, CollectionSlug } from 'payload'\nimport { createManifestBlock, manifestToProps } from '${importAdapter}'\nimport type { PayloadAdapterOptions } from '../../../shared/payload.js'\nimport type { ${name}Content, Payload${name}Document } from './${base}.types.js'\n\nconst manifest = ${JSON.stringify({ slug: manifest.slug, title: manifest.title, status: manifest.status, fields: manifest.fields }, null, 2)} as const\n\nexport interface Create${name}BlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[]${contentTypeOption} }\n\nexport function create${name}Block(options: Create${name}BlockOptions = {}): Block {\n  return createManifestBlock(manifest, options)\n}\n\nexport function ${name[0].toLowerCase() + name.slice(1)}ToProps(data: Payload${name}Document, options: PayloadAdapterOptions = {}): ${name}Content {\n  return manifestToProps(data, options)\n}\n`, manifest.slug === 'media-metrics-allentown' || relatedContentContract || solutionListContract || useCasesAdapter)
  const previewSource = manifest.slug === 'media-metrics-allentown'
    ? mediaMetricsPreview
    : manifest.slug === 'proof-metrics-allentown'
      ? `---
import ProofMetricsAllentown from './${base}.astro'

const rawContent = ${JSON.stringify(previewContent, null, 2)}
${catalogueAssetResolver}

const content = resolveCatalogueAssets(rawContent) as typeof rawContent
---
<ProofMetricsAllentown {...content} />
`
    : `---
// @generated structural section preview.
import StructuralSection from '${importAstro}'

const content = ${JSON.stringify(previewContent, null, 2)}
const fields = ${JSON.stringify(fields, null, 2)}
const intro = ${JSON.stringify(previewIntro, null, 2)}
const ctas = ${JSON.stringify(previewCtas, null, 2)}
const media = ${JSON.stringify(previewMedia, null, 2)}
${catalogueAssetResolver}

const resolvedContent = resolveCatalogueAssets(content) as Record<string, unknown>
const resolvedMedia = resolveCatalogueAssets(media) as typeof media
---
<StructuralSection block=${JSON.stringify(block)} intro={intro} ctas={ctas} media={resolvedMedia} content={resolvedContent} fields={fields} />
${sectionTokenBridgeCss(block)}
${generatedComponentStyle(block)}
`
  await materialize(path.join(directory, `${base}.preview.astro`), previewSource, manifest.slug === 'media-metrics-allentown')
}
