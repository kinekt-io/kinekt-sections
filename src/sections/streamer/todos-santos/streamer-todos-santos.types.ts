import type { CtaGroup, SectionIntro, SectionTheme } from '../../../shared/content.js'
import type { SectionContentWidth } from '../../../shared/section-width.js'

export interface StreamerTodosSantosContent {
  contentWidth?: SectionContentWidth
  id?: string
  theme?: SectionTheme
  intro: SectionIntro
  ctas?: CtaGroup
  checklistHeading: string
  checklistItems: { text: string }[]
}

export type PayloadStreamerTodosSantosDocument = Record<string, unknown> & { id?: string }
