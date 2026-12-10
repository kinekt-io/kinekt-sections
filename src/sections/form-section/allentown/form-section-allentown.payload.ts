import type { Block, CollectionSlug, RelationshipFieldSingleValidation, SingleRelationshipField } from 'payload'
import { richTextToHtml } from '../../../shared/rich-text.js'
import {
  mediaToProps,
  ctaToProps,
  formToProps,
  optionalText,
  optionalSharpSolidIcon,
  requireObject,
  requireSharpSolidIcon,
  requireText,
  requireTheme,
  type PayloadAdapterOptions,
} from '../../../shared/payload.js'
import {
  contactMethodFields,
  isActionableHref,
  ctaFields,
  ctaStyleField,
  ctaIconField,
  formReferenceField,
  sectionContentWidthField,
  sectionIntroFields,
} from '../../../shared/payload-fields.js'
import { normalizeSectionContentWidth } from '../../../shared/section-width.js'
import { isCtaStyle } from '../../../shared/content.js'
import type {
  BetaFormSectionAllentownContent,
  ContactMethod,
  FormSectionImageAspectRatio,
  FormSectionAction,
  PayloadBetaFormSectionAllentownDocument,
} from './form-section-allentown.contract.js'


export interface CreateBetaFormSectionAllentownBlockOptions {
  mediaCollection?: CollectionSlug
  formCollection?: CollectionSlug
  targetCollections?: CollectionSlug[]
}

export function createBetaFormSectionAllentownBlock({
  mediaCollection = 'media',
  formCollection = 'embeds',
  targetCollections = ['pages'],
}: CreateBetaFormSectionAllentownBlockOptions = {}): Block {
  const requiredForm = formReferenceField('form', formCollection, true, true) as SingleRelationshipField & { hasMany?: false }
  const validateForm: RelationshipFieldSingleValidation = (value, context) =>
    context.siblingData && typeof context.siblingData === 'object'
      && 'displayMode' in context.siblingData && context.siblingData.displayMode === 'button'
      ? true
      : requiredForm.validate!(value, context)
  return {
    slug: 'beta-form-section-allentown',
    interfaceName: 'BetaFormSectionAllentown',
    labels: {
      singular: 'Form Section Allentown',
      plural: 'Form Section Allentown blocks',
    },
    fields: [
      sectionContentWidthField(),
      {
        name: 'theme',
        type: 'select',
        label: 'Theme',
        localized: true,
        required: true,
        defaultValue: 'semi-dark',
        options: ['light', 'semi-light', 'semi-dark', 'dark'].map((value) => ({ label: value, value })),
      },
      {
        name: 'intro',
        type: 'group',
        label: 'Intro block',
        localized: true,
        required: true,
        fields: sectionIntroFields(),
      },
      {
        name: 'image',
        type: 'upload',
        label: 'Image',
        relationTo: mediaCollection,
        localized: true,
      },
      {
        name: 'imageAspectRatio',
        type: 'select',
        label: 'Image aspect ratio',
        localized: true,
        defaultValue: '5:4',
        options: ['1:1', '16:9', '9:16', '5:4', '4:5'].map((value) => ({ label: value, value })),
      },
      {
        name: 'imagePosition',
        type: 'select',
        label: 'Image position',
        localized: true,
        required: true,
        defaultValue: 'left',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Right', value: 'right' },
        ],
        admin: {
          description: 'Desktop only. Mobile always presents media above the content.',
        },
      },
      {
        name: 'displayMode',
        type: 'select',
        label: 'Display',
        localized: true,
        required: true,
        defaultValue: 'inline',
        options: [
          { label: 'Button', value: 'button' },
          { label: 'Inline form', value: 'inline' },
          { label: 'Form modal', value: 'modal' },
        ],
      },
      {
        ...requiredForm,
        required: false,
        admin: {
          ...requiredForm.admin,
          condition: (_, siblingData) => siblingData?.displayMode !== 'button',
        },
        validate: validateForm,
      },
      {
        name: 'modalTrigger',
        type: 'group',
        label: 'Modal opener',
        localized: true,
        admin: { condition: (_, siblingData) => siblingData?.displayMode === 'modal' },
        validate: (value: unknown, { siblingData }: { siblingData?: Record<string, unknown> }) =>
          siblingData?.displayMode !== 'modal' || hasActionLabel(value) || 'Enter the modal opener label.',
        fields: [
          { name: 'label', type: 'text', label: 'Label' },
          { ...ctaStyleField(), required: false },
          ctaIconField(),
        ],
      },
      {
        name: 'cta',
        type: 'group',
        label: 'Button action',
        localized: true,
        admin: { condition: (_, siblingData) => siblingData?.displayMode === 'button' },
        validate: (value: unknown, { siblingData }: { siblingData?: Record<string, unknown> }) =>
          siblingData?.displayMode !== 'button' || hasActionLabel(value) || 'Enter the button label and destination.',
        fields: [
          { ...ctaStyleField(), required: false },
          ...ctaFields(targetCollections, false, true, formCollection),
        ],
      },
      {
        name: 'contactHeading',
        type: 'text',
        label: 'Contact heading',
        localized: true,
      },
      {
        name: 'contactMethods',
        type: 'array',
        label: 'Contact methods',
        localized: true,
        minRows: 1,
        fields: contactMethodFields(),
      },
    ],
  }
}

export function betaFormSectionAllentownToProps(
  data: PayloadBetaFormSectionAllentownDocument,
  options: PayloadAdapterOptions = {},
): BetaFormSectionAllentownContent {
  const intro = requireObject(data.intro, 'intro')
  const imagePosition = data.imagePosition

  if (imagePosition !== 'left' && imagePosition !== 'right') {
    throw new Error('imagePosition must be left or right.')
  }

  const imageAspectRatio = data.imageAspectRatio ?? '5:4'
  if (!isImageAspectRatio(imageAspectRatio)) {
    throw new Error('imageAspectRatio must be 1:1, 16:9, 9:16, 5:4 or 4:5.')
  }

  const contactMethods = contactMethodsToProps(data.contactMethods)
  const action = actionToProps(data, options)

  return {
    contentWidth: normalizeSectionContentWidth(data.contentWidth),
    theme: requireTheme(data.theme),
    intro: {
      accentHeading: optionalText(intro.accentHeading, 'intro.accentHeading'),
      heading: requireText(intro.heading, 'intro.heading'),
      ...(intro.description ? { description: { html: richTextToHtml(intro.description, 'intro.description') } } : {}),
    },
    ...(data.image ? { image: mediaToProps(data.image, 'image', options) } : {}),
    imageAspectRatio,
    imagePosition,
    ...action,
    ...(optionalText(data.contactHeading, 'contactHeading') ? { contactHeading: optionalText(data.contactHeading, 'contactHeading') } : {}),
    ...(contactMethods ? { contactMethods } : {}),
  }
}

function hasActionLabel(value: unknown): boolean {
  return value !== null && typeof value === 'object' && 'label' in value
    && typeof value.label === 'string' && value.label.trim().length > 0
}

function actionToProps(data: PayloadBetaFormSectionAllentownDocument, options: PayloadAdapterOptions): FormSectionAction {
  if (data.displayMode === 'button') {
    return { displayMode: 'button', cta: ctaToProps(data.cta, 'cta', options) }
  }
  if (data.displayMode === 'inline') {
    return { displayMode: 'inline', form: formToProps(data.form, 'form') }
  }
  if (data.displayMode === 'modal') {
    const trigger = requireObject(data.modalTrigger, 'modalTrigger')
    const icon = optionalSharpSolidIcon(trigger.icon, 'modalTrigger.icon')
    return {
      displayMode: 'modal',
      form: formToProps(data.form, 'form'),
      modalTrigger: {
        label: requireText(trigger.label, 'modalTrigger.label'),
        style: isCtaStyle(trigger.style) ? trigger.style : 'primary',
        ...(icon ? { icon } : {}),
      },
    }
  }
  throw new Error('displayMode must be inline, modal or button.')
}


function isImageAspectRatio(value: unknown): value is FormSectionImageAspectRatio {
  return value === '1:1' || value === '16:9' || value === '9:16' || value === '5:4' || value === '4:5'
}

function contactMethodsToProps(value: unknown): ContactMethod[] | undefined {
  if (value === undefined || value === null) return undefined
  if (!Array.isArray(value)) throw new Error('contactMethods must be a list.')

  const methods = value.map((entry, index) => {
    const method = requireObject(entry, `contactMethods[${index}]`)
    const icon = requireSharpSolidIcon(method.icon, `contactMethods[${index}].icon`)

    const href = requireText(method.href, `contactMethods[${index}].href`)
    if (!isActionableHref(href)) throw new Error(`contactMethods[${index}].href is not an actionable link.`)

    return {
      icon,
      label: requireText(method.label, `contactMethods[${index}].label`),
      href,
    }
  })

  return methods.length ? methods : undefined
}

