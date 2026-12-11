// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaProductHeroAllentownContent, PayloadBetaProductHeroAllentownDocument } from './product-hero-allentown.types.js'

const manifest = {
  "slug": "product-hero-allentown",
  "title": "Product Hero Allentown",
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
    "featureListTitle": {
      "kind": "text",
      "required": true,
      "localized": true
    },
    "features": {
      "kind": "featureItems",
      "required": true,
      "localized": true,
      "minItems": 1,
      "description": "Short product features. The renderer supplies the check marker."
    },
    "ctaGroup": {
      "kind": "component",
      "componentId": "components/cta-group/allentown",
      "required": true,
      "localized": true,
      "fields": {
        "buttons": {
          "kind": "ctaGroup",
          "required": false,
          "localized": true,
          "minItems": 0,
          "maxItems": 2,
          "description": "Add zero, one or two actions. Set each action’s style, label, and Content, URL, or Form target. A Form target opens its HubSpot embed code in a modal."
        }
      }
    },
    "media": {
      "kind": "media",
      "required": true,
      "localized": true,
      "description": "Desktop hero media."
    },
    "mobileMedia": {
      "kind": "media",
      "required": false,
      "localized": true,
      "description": "Optional mobile-specific hero media."
    }
  }
} as const

export interface CreateBetaProductHeroAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaProductHeroAllentownBlock(options: CreateBetaProductHeroAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaProductHeroAllentownToProps(data: PayloadBetaProductHeroAllentownDocument, options: PayloadAdapterOptions = {}): BetaProductHeroAllentownContent {
  return manifestToProps(data, options)
}
