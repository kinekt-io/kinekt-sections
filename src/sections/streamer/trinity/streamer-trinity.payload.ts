import type { Block, CollectionSlug, Field } from 'payload'
import { ctaFields, ctaStyleField, sectionContentWidthField, sectionIntroFields } from '../../../shared/payload-fields.js'
import { ctaGroupToProps, optionalText, requireArray, requireObject, requireText, requireTheme, type PayloadAdapterOptions } from '../../../shared/payload.js'
import { richTextToHtml } from '../../../shared/rich-text.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'
import type { PayloadStreamerTrinityDocument, StreamerTrinityContent } from './streamer-trinity.types.js'

export interface CreateStreamerTrinityBlockOptions {
  targetCollections?: CollectionSlug[]
}

function actionFields(targetCollections: CollectionSlug[]): Field[] {
  return [{
    name: 'ctas',
    type: 'array',
    localized: true,
    minRows: 0,
    maxRows: 2,
    admin: {
      initCollapsed: true,
      description: 'Add zero, one or two actions. Set each action to Primary, Secondary, Clear or Clear base.',
    },
    fields: [ctaStyleField(), ...ctaFields(targetCollections, false, true)],
  }]
}

export function createStreamerTrinityBlock({ targetCollections = ['pages'] }: CreateStreamerTrinityBlockOptions = {}): Block {
  return {
    slug: 'beta-streamer-trinity',
    interfaceName: 'StreamerTrinity',
    labels: {
      singular: 'Streamer Trinity',
      plural: 'Streamer Trinity blocks',
    },
    fields: [
      sectionContentWidthField(),
      {
        name: 'theme',
        type: 'select',
        localized: true,
        required: true,
        defaultValue: 'dark',
        options: ['light', 'semi-light', 'semi-dark', 'dark'].map((value) => ({ label: value, value })),
      },
      { name: 'intro', type: 'group', localized: true, fields: sectionIntroFields() },
      {
        name: 'checklistItems',
        type: 'array',
        localized: true,
        required: true,
        minRows: 1,
        fields: [{
          name: 'text',
          type: 'text',
          required: true,
          validate: (value: unknown) => typeof value === 'string' && value.trim().length > 0 || 'Enter non-empty text.',
        }],
      },
      ...actionFields(targetCollections),
    ],
  }
}

export function streamerTrinityToProps(data: PayloadStreamerTrinityDocument, options: PayloadAdapterOptions = {}): StreamerTrinityContent {
  const intro = requireObject(data.intro, 'intro')
  const checklistItems = requireArray(data.checklistItems, 'checklistItems').map((item, index) => {
    const checklistItem = requireObject(item, `checklistItems[${index}]`)
    return { text: requireText(checklistItem.text, `checklistItems[${index}].text`) }
  })
  const ctas = ctaGroupToProps(data.ctas, 'ctas', options)
  const accentHeading = optionalText(intro.accentHeading, 'intro.accentHeading')

  return {
    contentWidth: normalizeSectionContentWidth(data.contentWidth),
    theme: requireTheme(data.theme),
    intro: {
      heading: requireText(intro.heading, 'intro.heading'),
      ...(accentHeading ? { accentHeading } : {}),
      ...(intro.description ? { description: { html: richTextToHtml(intro.description, 'intro.description') } } : {}),
    },
    checklistItems,
    ...(ctas ? { ctas } : {}),
  }
}
