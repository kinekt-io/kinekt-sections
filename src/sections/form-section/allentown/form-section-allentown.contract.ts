import type { Cta, CtaStyle, Media, SectionIntro } from '../../../shared/content.js'
import type { BetaTheme } from '../../../shared/payload.js'
import type { SectionContentWidth } from '../../../shared/section-width.js'

export type FormSectionImagePosition = 'left' | 'right'
export type FormSectionImageAspectRatio = '1:1' | '16:9' | '9:16' | '5:4' | '4:5'
export type FormSectionDisplayMode = 'inline' | 'modal' | 'button'
export interface FormSectionModalTrigger { label: string; style?: CtaStyle; icon?: string }
export type ContactMethodIcon = string

export interface ContactMethod {
  icon: ContactMethodIcon
  label: string
  href: string
}

interface FormSectionBaseContent {
  contentWidth?: SectionContentWidth
  theme: BetaTheme
  intro: SectionIntro
  image?: Media
  imageAspectRatio?: FormSectionImageAspectRatio
  imagePosition: FormSectionImagePosition
  contactHeading?: string
  contactMethods?: ContactMethod[]
}

export type FormSectionAction =
  | { displayMode: 'inline'; form: string }
  | { displayMode: 'modal'; form: string; modalTrigger: FormSectionModalTrigger }
  | { displayMode: 'button'; cta?: Cta }

export type BetaFormSectionAllentownContent = FormSectionBaseContent & FormSectionAction

type DraftFields<T> = { [Field in keyof T]?: T[Field] | null }
type PayloadID = string | number

export interface PayloadBetaFormSectionAllentownDocument extends DraftFields<Omit<FormSectionBaseContent, 'intro' | 'image' | 'contactMethods'>> {
  blockType?: string
  displayMode?: FormSectionDisplayMode | null
  form?: unknown
  cta?: unknown
  modalTrigger?: { label?: string | null; style?: CtaStyle | null; icon?: string | null } | null
  intro?: {
    accentHeading?: string | null
    heading?: string | null
    description?: unknown
  } | null
  image?: (DraftFields<Media> & { id?: PayloadID }) | PayloadID | null
  contactMethods?: Array<{
    icon?: string | null
    label?: string | null
    href?: string | null
  }> | null
}
