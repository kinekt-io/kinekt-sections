// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaActionContactAllentownContent, PayloadBetaActionContactAllentownDocument } from './action-contact-allentown.types.js'

const manifest = {
  "slug": "action-contact-allentown",
  "title": "Action Contact Allentown",
  "status": "beta",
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
      "required": true,
      "localized": true
    },
    "actionHeading": {
      "kind": "text",
      "required": true,
      "localized": true
    },
    "actions": {
      "kind": "ctaGroup",
      "required": true,
      "localized": true,
      "description": "One or more direct contact actions using Button Allentown controls."
    },
    "responseTime": {
      "kind": "text",
      "required": false,
      "localized": true,
      "description": "Optional response-time text directly below the action heading and above the action buttons. Empty values are hidden."
    },
    "actionNote": {
      "kind": "text",
      "required": false,
      "localized": true
    },
    "contactHeading": {
      "kind": "text",
      "required": true,
      "localized": true
    },
    "contactMethods": {
      "kind": "componentList",
      "componentId": "components/contact-method/allentown",
      "required": true,
      "localized": true,
      "minItems": 1,
      "fields": {
        "icon": {
          "kind": "text",
          "required": true,
          "localized": true,
          "description": "Font Awesome 7 Sharp Solid icon name, for example phone or envelope."
        },
        "label": {
          "kind": "text",
          "required": true,
          "localized": true
        },
        "href": {
          "kind": "text",
          "required": true,
          "localized": true,
          "description": "Actionable URI such as mailto:, tel: or https:."
        }
      }
    }
  }
} as const

export interface CreateBetaActionContactAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaActionContactAllentownBlock(options: CreateBetaActionContactAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaActionContactAllentownToProps(data: PayloadBetaActionContactAllentownDocument, options: PayloadAdapterOptions = {}): BetaActionContactAllentownContent {
  return manifestToProps(data, options)
}
