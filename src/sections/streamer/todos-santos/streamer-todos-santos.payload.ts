import type { Block, CollectionSlug, Field } from 'payload'
import { ctaFields, ctaStyleField, sectionContentWidthField, sectionIntroFields } from '../../../shared/payload-fields.js'
import { ctaGroupToProps, optionalText, requireArray, requireObject, requireText, requireTheme, type PayloadAdapterOptions } from '../../../shared/payload.js'
import { richTextToHtml } from '../../../shared/rich-text.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'
import type { PayloadStreamerTodosSantosDocument, StreamerTodosSantosContent } from './streamer-todos-santos.types.js'

export interface CreateStreamerTodosSantosBlockOptions {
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

export function createStreamerTodosSantosBlock({ targetCollections = ['pages'] }: CreateStreamerTodosSantosBlockOptions = {}): Block {
  return {
    slug: 'beta-streamer-todos-santos',
    interfaceName: 'StreamerTodosSantos',
    labels: {
      singular: 'Streamer Todos Santos',
      plural: 'Streamer Todos Santos blocks',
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
      { name: 'checklistHeading', type: 'text', localized: true, required: true, validate: (value: unknown) => typeof value === 'string' && value.trim().length > 0 || 'Enter non-empty text.' },
      ...actionFields(targetCollections),
    ],
  }
}

export function streamerTodosSantosToProps(data: PayloadStreamerTodosSantosDocument, options: PayloadAdapterOptions = {}): StreamerTodosSantosContent {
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
    checklistHeading: requireText(data.checklistHeading, 'checklistHeading'),
    checklistItems,
    ...(ctas ? { ctas } : {}),
  }
}
