# Streamer Todos Santos

Compact themed section with Intro and optional actions beside a titled checklist. Based on [Handoff (dev), Section - Scale and supply chain](https://www.figma.com/design/7rHrxb3twyBvPo9QxkOBly/KSW-1-Tulip-Tech-Website?node-id=6347-156285).

## Content contract

All editor-owned fields are localized: `contentWidth`, `theme`, `intro`, `ctas`, `checklistHeading` and `checklistItems`. Intro reuses the shared heading, optional accent and rich-text description. CTA Group accepts zero to two standard actions. The checklist requires a heading and at least one non-empty text item; checkmarks are fixed decorative Sharp Solid SVGs from the existing Checklist Item component.

Renderer-owned `headingLevel` defaults to h2; the checklist heading uses the next heading level. Stored Payload block slug: `beta-streamer-todos-santos`. Factory: `createStreamerTodosSantosBlock`; adapter: `streamerTodosSantosToProps`.

## Layout and accessibility

Wide containers pair Intro/actions on the left with checklist content on the right, vertically centered. Narrow containers stack Intro, actions and checklist in that DOM order. Container queries also keep narrowed section-width variants readable. The checklist stays a semantic list, with separators only between rows. There is no client JavaScript, media, animation or hidden content.

Use the existing four themes and standard/80%/70%/50% content-width choices. Shared theme tokens control ink, accent and separators. Customer-specific glows and background art remain outside this contract.

## Integration boundary

This change adds shared package entrypoints and a catalogue preview only. It does not register the block in any customer CMS, replace MOQ/lead-time records, change customer content, or publish a customer site. Streamer Allentown and Trinity remain unchanged.
