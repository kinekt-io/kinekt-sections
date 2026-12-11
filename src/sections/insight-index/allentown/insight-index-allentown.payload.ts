// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaInsightIndexAllentownContent, PayloadBetaInsightIndexAllentownDocument } from './insight-index-allentown.types.js'

const manifest = {
  "slug": "insight-index-allentown",
  "title": "Insight Index Allentown",
  "status": "prerelease",
  "fields": {
    "contentWidth": {
      "kind": "select",
      "required": false,
      "localized": true,
      "defaultValue": "standard",
      "options": [
        "standard",
        "80",
        "70",
        "50"
      ],
      "description": "Maximum content width: Standard (100%), 80%, 70%, or 50%."
    },
    "theme": {
      "kind": "select",
      "required": true,
      "localized": true,
      "options": [
        "light",
        "semi-light",
        "semi-dark",
        "dark"
      ],
      "description": "CMS-selected presentation setting passed to the renderer."
    },
    "contentType": {
      "kind": "contentType",
      "required": true,
      "localized": true,
      "description": "Choose the content type that fills this index. The frontend lists its published records for the active Region and locale automatically."
    }
  }
} as const

export interface CreateBetaInsightIndexAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[]; contentTypeOptions?: ReadonlyArray<{ label: string; value: CollectionSlug }> }

export function createBetaInsightIndexAllentownBlock(options: CreateBetaInsightIndexAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaInsightIndexAllentownToProps(data: PayloadBetaInsightIndexAllentownDocument, options: PayloadAdapterOptions = {}): BetaInsightIndexAllentownContent {
  return manifestToProps(data, options)
}
