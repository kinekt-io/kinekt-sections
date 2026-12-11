// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaFeaturedPageHeaderAllentownContent, PayloadBetaFeaturedPageHeaderAllentownDocument } from './featured-page-header-allentown.types.js'

const manifest = {
  "slug": "featured-page-header-allentown",
  "title": "Featured Page Header Allentown",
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
    "intro": {
      "kind": "component",
      "componentId": "components/intro/allentown",
      "required": true,
      "localized": true,
      "description": "Use the optional Intro description only in a renderer variation that supports it.",
      "fields": {
        "accentHeading": {
          "kind": "text",
          "required": false,
          "localized": true
        },
        "heading": {
          "kind": "text",
          "required": true,
          "localized": true
        },
        "description": {
          "kind": "richText",
          "required": false,
          "localized": true
        }
      }
    },
    "insightSources": {
      "kind": "contentReferenceList",
      "required": true,
      "localized": true,
      "minItems": 1,
      "description": "Select published content. Its title, route, optional description, card image, article type, and subjects are rendered automatically."
    }
  }
} as const

export interface CreateBetaFeaturedPageHeaderAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaFeaturedPageHeaderAllentownBlock(options: CreateBetaFeaturedPageHeaderAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaFeaturedPageHeaderAllentownToProps(data: PayloadBetaFeaturedPageHeaderAllentownDocument, options: PayloadAdapterOptions = {}): BetaFeaturedPageHeaderAllentownContent {
  return manifestToProps(data, options)
}
