// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaProductFinderFormAllentownContent, PayloadBetaProductFinderFormAllentownDocument } from './product-finder-form-allentown.types.js'

const manifest = {
  "slug": "product-finder-form-allentown",
  "title": "Product Finder Form Allentown",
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

export interface CreateBetaProductFinderFormAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaProductFinderFormAllentownBlock(options: CreateBetaProductFinderFormAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaProductFinderFormAllentownToProps(data: PayloadBetaProductFinderFormAllentownDocument, options: PayloadAdapterOptions = {}): BetaProductFinderFormAllentownContent {
  return manifestToProps(data, options)
}
