// @generated structural section — source manifest remains the contract.
import type { Block, CollectionSlug } from 'payload'
import { createManifestBlock, manifestToProps } from '../../../shared/manifest-block.js'
import type { PayloadAdapterOptions } from '../../../shared/payload.js'
import type { BetaCaseHeaderAllentownContent, PayloadBetaCaseHeaderAllentownDocument } from './case-header-allentown.types.js'

const manifest = {
  "slug": "case-header-allentown",
  "title": "Case Header Allentown",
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
    "customerLogo": {
      "kind": "media",
      "required": false,
      "localized": true,
      "description": "Optional customer logo displayed beside the Case Header introduction."
    },
    "heroMedia": {
      "kind": "component",
      "componentId": "components/content-hero-media/allentown",
      "required": true,
      "localized": true,
      "fields": {
        "sourceType": {
          "kind": "select",
          "required": true,
          "localized": true,
          "options": [
            "image",
            "uploaded-video",
            "external-video"
          ],
          "description": "Select one source. The paired adapter validates the matching media field and never renders multiple source types."
        },
        "image": {
          "kind": "media",
          "required": false,
          "localized": true,
          "description": "Required when Source type is image. Used as the Article hero and its related-content card image."
        },
        "video": {
          "kind": "video",
          "required": false,
          "localized": true,
          "description": "Required when Source type is uploaded-video. Stored in the customer S3-backed Media collection."
        },
        "externalVideoUrl": {
          "kind": "text",
          "required": false,
          "localized": true,
          "description": "Required when Source type is external-video. The adapter validates the supported external provider URL."
        },
        "poster": {
          "kind": "media",
          "required": false,
          "localized": true,
          "description": "Required for either video source. Used before playback and as the Case featured image in related-content cards."
        }
      }
    }
  }
} as const

export interface CreateBetaCaseHeaderAllentownBlockOptions { mediaCollection?: CollectionSlug; formCollection?: CollectionSlug; faqCollection?: CollectionSlug; targetCollections?: CollectionSlug[] }

export function createBetaCaseHeaderAllentownBlock(options: CreateBetaCaseHeaderAllentownBlockOptions = {}): Block {
  return createManifestBlock(manifest, options)
}

export function betaCaseHeaderAllentownToProps(data: PayloadBetaCaseHeaderAllentownDocument, options: PayloadAdapterOptions = {}): BetaCaseHeaderAllentownContent {
  return manifestToProps(data, options)
}
