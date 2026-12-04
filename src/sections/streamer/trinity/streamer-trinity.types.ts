import type { CtaGroup, SectionIntro, SectionTheme } from '../../../shared/content.js'
import type { SectionContentWidth } from '../../../shared/section-width.js'

export interface StreamerTrinityChecklistItem {
  text: string
}

export interface StreamerTrinityContent {
  contentWidth?: SectionContentWidth
  id?: string
  theme?: SectionTheme
  intro: SectionIntro
  checklistItems: StreamerTrinityChecklistItem[]
  ctas?: CtaGroup
}

export type PayloadStreamerTrinityDocument = Record<string, unknown> & { id?: string }
