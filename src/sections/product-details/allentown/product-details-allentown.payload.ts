// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaProductDetailsAllentownContent, PayloadBetaProductDetailsAllentownDocument } from './product-details-allentown.types.js'

const manifest = {
  "slug": "product-details-allentown",
  "title": "Product Details Allentown",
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
    "image": {
      "kind": "media",
      "required": false,
      "localized": true
    },
    "detailLabel": {
      "kind": "text",
      "required": true,
      "localized": true
    },
    "items": {
      "kind": "componentList",
      "componentId": "components/product-detail-item/allentown",
      "required": true,
      "localized": true,
      "minItems": 1,
      "fields": {
        "title": {
          "kind": "text",
          "required": true,
          "localized": true
        },
        "subtitle": {
          "kind": "text",
          "required": false,
          "localized": true
        },
        "description": {
          "kind": "richText",
          "required": true,
          "localized": true
        },
        "detailHeading": {
          "kind": "text",
          "required": false,
          "localized": true
        },
        "details": {
          "kind": "componentList",
          "componentId": "atoms/label/allentown",
          "required": false,
          "localized": true,
          "minItems": 0,
          "fields": {
            "text": {
              "kind": "text",
              "required": true,
              "localized": true
            },
            "icon": {
              "kind": "text",
              "required": false,
              "localized": true,
              "description": "Optional Font Awesome 7 Sharp Solid icon name rendered before the label text."
            }
          }
        }
      }
    }
  }
} as const

export interface CreateBetaProductDetailsAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaProductDetailsAllentownBlock(options: CreateBetaProductDetailsAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaProductDetailsAllentownToProps(data: PayloadBetaProductDetailsAllentownDocument, options: PayloadAdapterOptions = {}): BetaProductDetailsAllentownContent {
  return manifestToProps(data, options)
}
