// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaSupportContactAllentownContent, PayloadBetaSupportContactAllentownDocument } from './support-contact-allentown.types.js'

const manifest = {
  "slug": "support-contact-allentown",
  "title": "Support Contact Allentown",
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
    "contactHeading": {
      "kind": "text",
      "required": false,
      "localized": true
    },
    "contactMethods": {
      "kind": "componentList",
      "componentId": "components/contact-method/allentown",
      "required": false,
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
    },
    "formHeading": {
      "kind": "text",
      "required": false,
      "localized": true
    },
    "form": {
      "kind": "formEmbed",
      "required": true,
      "localized": true,
      "description": "HubSpot embed code. The catalogue renders a safe placeholder through components/form-embed/allentown; the integration owns execution of the embed."
    },
    "formPresentation": {
      "kind": "formModal",
      "required": false,
      "localized": true,
      "description": "Show the supplied form in a modal after an editor-configured opener is selected. Leave off to preserve the inline form."
    }
  }
} as const

export interface CreateBetaSupportContactAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaSupportContactAllentownBlock(options: CreateBetaSupportContactAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaSupportContactAllentownToProps(data: PayloadBetaSupportContactAllentownDocument, options: PayloadAdapterOptions = {}): BetaSupportContactAllentownContent {
  return manifestToProps(data, options)
}
