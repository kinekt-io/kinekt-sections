# Changelog

## Unreleased

### Added

- Add typed WhatsApp/Signal Region link CTA destinations, resolved through the host's current-region callback. Keep complete authored provider URLs, including safe native app links. Missing or invalid settings omit only the affected button, with no stale URL fallback; structural and generated manifest adapters both propagate the callback.
- Expose the HD Engineering Allentown expanded-state `hideInformationLabel` as localized editor content, alongside `moreInformationLabel`; pass authored values through the generated Payload adapter to the existing toggle renderer.
- Render Editorial Content Allentown quotes in `--text-xxl` with line-height `1.7` at every viewport width; remove the desktop heading-size override while keeping author captions unchanged.
- Give Form Section Allentown three explicit localized display modes: a standard URL/Content/Form CTA button, an inline reusable form, or a dedicated form-modal opener. Only inline and modal modes require a section-level form. Before upgrading stored blocks, migrate legacy `formPresentation.enabled` to `displayMode` (`modal` when true, otherwise `inline`) and preserve the remaining opener fields in `modalTrigger`; do not infer a button destination.
- Pause opt-in carousel autoplay when less than one third is visible, including while it remains partially onscreen. Resume at the threshold without counting paused time toward the next slide.

- Add prerelease Streamer Todos Santos: localized Intro and zero-to-two standard CTAs beside a titled checklist with separated rows. Narrow containers stack Intro/actions before the checklist. Reuse shared Checklist Item and theme tokens; keep customer glows and all customer integration outside the shared section.
- Add prerelease Streamer Trinity with localized Intro, a fixed-checkmark list in two desktop/one mobile columns, and zero-to-two standard CTAs. Its checklist text follows section ink (white on dark), independently of the accent-colored checks and other checklist components. Keep customer-specific decoration outside shared content and preserve existing Streamer records.

- Add optional localized Action Contact `responseTime` text directly below the action heading and above its buttons; empty values stay hidden and existing content is not rewritten.
- Support Font Awesome Brands SVG icons alongside Sharp Solid, including WhatsApp and Signal.
- Keep pages buildable when stored icon names are invalid: omit optional icons and use `circle-question` for required icons. Editor validation now checks the installed icon registry, not just name syntax.

- Add prerelease Product Hero Trinity with the Battery Models Trinity card contract, an optional editable featured flightpath, and zero-to-two actions below the cards instead of a callout.
- Add prerelease Battery Models Trinity with reusable model cards, editable one-to-five ratings, webshop/specification links, and an optional Callout.
- Add prerelease Streamer Allentown with the standard Intro and optional zero-to-two CTA Group.
- Add optional localized results headings to Case Studies slides and editable Problem Solution animation labels; empty labels render no text.
- Add optional zero-to-two CTA groups below the Process Story Allentown intro, below its item list, and within each item; resolve Content-or-URL targets through the shared adapter.
- Expose the existing Sharp Solid icon-name validator and SVG resolver through `@kinekt-io/components/icons` for consuming CMS configurations.
- Add `clear-base` to shared CTA styles: clear-button presentation with icons inheriting the text color.
- Add optional zero-to-two CTA groups below the Steps Stage intro and below its steps; retain per-step CTA groups.
- Add optional localized Sharp Solid title icons to Use Case items through Facility Fact's title-prefix slot, using the section's theme accent.
- Add optional localized Solution List item CTA styles (`primary`, `secondary`, `clear`, or `clear-base`); retain CTA icons inside the rendered button.
- Autoplay the HD Cells media accordion with six-second progress bars, synchronized media, hover/offscreen pause, and a permanent stop after explicit selection; reduced-motion and single-item views retain manual disclosures.
- Add a localized Content width selector to all 53 sections and both catalogue inspectors: Standard, 80%, or 70% of the fixed desktop content-width cap, with responsive gutters and safe defaults for existing content.
- Add localized image-or-video media selection to Process Story Allentown. Trusted video embed HTML owns its responsive dimensions and an optional image remains its no-JavaScript fallback.
- Accept browser-valid CTA content-target anchors in the form `?query=value#element-id`; reject the former reversed query/fragment order.

### Changed

- Autoplay Case Studies Allentown on desktop widths (from 50rem): the current pagination line fills up over six seconds, then the carousel moves to the next case, wrapping to the first. It pauses while a mouse or pen is over the carousel, while focus is inside it, while less than a third of it is on screen and while the page is hidden, and its slide counter is not announced while it plays. Reduced motion disables it. The timing and media query are renderer defaults (`carouselAutoplay`, `carouselAutoplayMedia`), not CMS fields, built on the shared opt-in `data-kinekt-carousel-autoplay` carousel attribute.
- Draw every Subtitle Flight Path from its arrow to its dot, and show Battery Card Trinity ratings as one continuous bar that fills with the accent color to score / 5 (instead of five dots), row after row. Both animate the first time the element is on screen and its top reaches the middle of the viewport; an element the page cannot scroll that far animates once fully visible. They use the shared `data-kinekt-reveal` interaction (`initializeKinektReveals`); without JavaScript or `IntersectionObserver`, or when reduced motion is preferred, they render fully drawn and filled. Rating markup now uses `battery-card-trinity__meter`/`__meter-fill` instead of `__dots`/`__dot`/`__dot--active`; the `--kiw--battery-card-trinity-dot-size` token is replaced by meter width, height, color, fill and timing tokens.
- Show Solution List Allentown's mobile item navigation hover highlight only on devices that can hover. Touch screens kept the last tapped link highlighted, so it looked active beside the scrolled item's link.
- Give Product Hero Allentown equal desktop content/media tracks instead of a fixed-width text column; preserve full-width mobile intros and independent article-card excerpt limits.
- Remove obsolete Tabs Allentown intro bottom padding so the existing container gap supplies title-to-content spacing only once.
- Restore Action Contact's existing space-m heading-to-description gap by removing its description from the more-specific margin reset; other sections and spacing roles are unchanged.

- Selecting an HD Engineering topic (in both HD Engineering and HD Cells Engineering) animates its details open and minimises them after five seconds in view; the countdown pauses while a mouse or pen hovers the topic and restarts when it leaves. The More/Hide information toggle, focus or a press inside the details keep them as chosen until the topic is selected again. Inactive topics start minimised so each selection reveals its details.
- Name the HD Engineering topic toggle by its action: `moreInformationLabel` while minimised and a new renderer `hideInformationLabel` (default "Hide information") while shown, with a chevron that turns instead of a plus turning into a cross.
- Fix Solution List label padding at 11px block / 16px inline and prevent its content grid from stretching labels to the image height; align FAQ overview actions to their list at every width; remove extra mobile Problem/Solution top spacing and its upper-gutter mask while retaining the existing header offset and opaque stage.
- Stack mobile specification labels above their values with space-xl vertical padding on every row, no inter-row gap and no horizontal scrolling; reset Roadmap content list margins and top-level checklist indentation, preserve theme-aware Read More checks, and use neutral-dark for Roadmap future status without recoloring other states.
- Keep Proof Metrics Trinity's Intro compact with zero internal gap and activate its existing container gap with grid layout; cap Engineering intros at80ch, retain6px information-card corners on mobile, and correct contact/tab note and intrinsic button presentation.
- Inset shared HD Engineering topic overlays by positive space-xs at both inline edges and the block end instead of extending them outside their image.
- Let Contact Channels mobile intros use the available width while preserving the desktop one-third/two-thirds columns.
- Align Featured Insights titles/excerpts, Density Comparison values and Progress List headings/statuses with their component typography tokens; keep status labels content-sized.
- Balance Case Studies intro and Solution List callout copy, and enlarge Solution List media to one third of the desktop row.
- Pause Process Story Trinity auto-progression on individual step hover or focus, not the section background. Use an exact `space-xl` intro/action gap.
- Progressively animate Process Story Trinity and Media Accordion disclosure heights with native intrinsic-size transitions; reduced-motion preferences retain immediate disclosure changes.
- Add a reduced-motion-aware roadmap filter reveal, tighter description-list spacing and the final facts-row divider.
- Replace Case Studies slide-copy fields with localized Manual article selection and Automatic content-type/article-type filters. Consumers must hydrate `carousel.items` from published articles in the current region and migrate existing article destinations to `caseSources`. Empty automatic results render no section; missing hydration is rejected.

- Render semantic component icons with Font Awesome 7 Pro Sharp Solid SVG definitions instead of Free Solid or handcrafted stroke glyphs.
- Accept optional free-text Sharp Solid icon names in Payload icon fields, including CTA groups, with runtime validation of populated names.
- Require a build-only Pro Package Token for dependency installation; keep icon fonts and credentials out of browser output.
- Use rich-text description fields throughout sections and reusable content blocks, preserving paragraph, list, emphasis, and safe link formatting in Astro.
- Use shared capped flightpaths for Case Studies and both Featured Insights headers.
- Use theme-aware accent colors for Process Story Trinity numbers and SVG icons; only numbered markers inherit the monospace font token.
- Replace MOQ Lead Times' fixed facts with one or two editable info columns containing repeatable row titles and labels, plus the shared optional CTA group. Existing CMS content requires migration from `moq`, `leadTimes`, and `cta` to `infoColumns` and `ctas`.
- Size MOQ headings one visual level below their semantic level and use the theme accent for MOQ and Product Hero checklist icons.
- Allow one to four Media Metrics Allentown entries instead of requiring exactly four; enforce both limits in Payload.
- Use regular `400` weight for Next Step numbers through a component-owned font-weight token.
- Use regular `400` weight for Process Story Trinity numbered markers through a component-owned font-weight token.
- Use a 3:2 text-to-media grid for Hero Allentown on desktop; below 50rem, both stacked blocks and their reading width fill the available container.
- Swap Primary and Secondary colors on hover and keyboard focus. Clear text takes its icon's theme accent; Clear base uses the accent for both text and icon.
- Remove HD Cells header width caps and use `primary-light` for its intro descriptions and cell subtitles through component tokens.
- Reduce Proof Metrics gaps to `space-m`; keep values on one line and allow whole metric items to move to the next row instead.
- Let Hero Allentown intro headings and descriptions fill the text column on desktop as well as mobile.
- Normalize main section containers to the selected content-width cap while preserving internal column layouts and full-bleed media; let Hero Trinity copy fill its content container below 50rem.
- Use 1:2 media-to-content desktop columns for Process Story Allentown with media. Numbered modes retain their ordered list and zero-padded markers.

### Fixed

- Give Battery Card Trinity, Action Contact Allentown, Tabs Allentown and featured Event Card Allentown media a `sizes` hint for their real slot. Browsers without `sizes="auto"` assumed full viewport width, loaded the widest rendition into a small slot and shrank it with jagged edges and text.
- Keep Solution List Allentown's sticky mobile item navigation in step with the page: the item becomes `aria-current` once its top passes halfway down the space below the navigation (for short items, once half of the previous item has scrolled past) and the navigation scrolls sideways to keep it visible. Previously the first item stayed active. The behavior is the shared `data-kinekt-scrollspy` interaction; without JavaScript the first item remains marked.
- Always emit a `sizes` attribute for responsive media. Without one, browsers assumed every image spanned the viewport and downloaded renditions sized for full width, even for small cards. Lazy media uses `sizes="auto, …"`; each placement supplies a layout hint measured from its rendered width. `KinektMedia` accepts a `sizes` hint, content-supplied `sizes` text still wins and a raw Payload rendition map is never rendered as the attribute. Case Studies slide images now render their AVIF renditions instead of only the full-size file.
- Replace Output Card Grid Allentown's fixed Primary/Secondary Payload groups with the standard collapsed zero-to-two CTA array and per-action styles. Before updating a populated CMS, migrate stored `ctas.primary`/`ctas.secondary` objects to CTA rows, preserving their selected styles and targets.
- Replace Read More Allentown's fixed Primary/Secondary Payload groups with the standard collapsed zero-to-two CTA array and per-action styles. Before updating a populated CMS, migrate stored `ctas.primary`/`ctas.secondary` objects to CTA rows, preserving their selected styles and targets.

- Render configured arrow-right and arrow-down icons for Case Studies Allentown header and slide CTAs, retaining the current content-target contract and component-owned styles.
- Normalize Use Cases rich-text descriptions and content-target CTA groups before rendering.
- Render configured Sharp Solid icons throughout reusable labels, lists, buttons, and contact methods. Contact icons no longer depend on the former fixed enum.
- Accept empty optional Case Studies results and quotes without an author name. Author role and avatar require a name, and author details require quote text.
- Validate partial CTA and quote input before publication while allowing incomplete drafts. Keep empty CTA groups optional, normalize numeric content IDs, and accept an unset CTA icon.
- Omit incomplete optional CTAs during frontend conversion, including nested callouts, without dropping their section or page. Keep publish-time validation, required CTA validation and URL safety checks intact.
- Synchronize Process Story Trinity progression with its six-second linear timer fill. Hover and offscreen pauses preserve elapsed progress; clicking stops autoplay and fills the selected timer.
- Expose Steps Stage item descriptions as native Payload rich text instead of textareas, matching the existing rich-text renderer and stored editor data.
- Use `primary-light` for both Homepage Problem Solution intros and reusable item descriptions in dark and semi-dark, and `primary` for Read More descriptions in semi-light.
- Size Form Section intro headings one visual level below their semantic tag. Use theme-aware contact text and accent icons, token-based large contact headings with 1.2 line height, and a divider between the form and contact list.
- Let Density Comparison intros and headings fill their container, size table headers with `h5`, and alternate full/half-opacity theme-aware backgrounds in middle-column data cells only. Heading cells stay transparent and all value icons use the theme accent.
- Place Featured Insights' section CTA below the recent articles, retaining mobile access. Render supplied `kindIcon` names as accent-colored SVGs, use explicit card text classes, and give featured/recent descriptions the same theme-aware primary colors.
- Align Solution List's direct callout with the list inside one content container, add a dedicated larger callout separation, and use the theme accent for item accent headings.
- Cap the Case Studies intro at 60ch; use theme-aware descriptions, mixed-case medium labels, hanging/inline accent quotation marks, and tighter semibold-name/regular-role attribution. Avoid duplicated outer quote marks in authored text.
- Forward the published-content resolver into Product Options CTA groups so valid internal links no longer exclude their containing page from a static build.
- Resolve Battery Models, Steps Stage, and MOQ content-target CTAs through the shared structural adapter instead of dropping internal-link buttons.
- Separate Steps Stage items with internal borders only; align flightpath arrow, line, and endpoint on one centerline.
- Remove Case Studies quote indentation, inherit the mono font token, and use zero author row gap. Allow hanging quotation marks past the carousel clipping edge without horizontal page overflow.
- Correct the Product Hero Allentown design reference to [Hero Section - Battery Packs](https://www.figma.com/design/7rHrxb3twyBvPo9QxkOBly/KSW-1-Tulip-Tech-Website?node-id=5255-538028&t=OtYEVTRRdAJJYQ0v-11); content fields and rendering are unchanged.
- Let FAQ intros use the section content width while FAQ items and the Callout remain at `width-l`.

## 26.10.2-beta.25 — 2026-10-23

### Changed

- Replace Form Section Allentown's generic JSON fields with native localized Payload controls for theme, Intro Block, media, image position, HubSpot embed code and repeatable contact methods.
- Preserve the existing prerelease block slug while validating and adapting the native fields into the Astro renderer contract.
- Materialize reusable component manifests as nested native Payload groups and arrays instead of generic JSON controls.
- Localize every editor-owned manifest field, including themes, media choices and display options.
- Standardize section buttons on a shared Content-or-URL destination contract that can target Pages and every configured content collection.

## 26.10.2-beta.24 — 2026-10-23

### Changed

- Allow every CTA Group to omit its primary button, secondary button, or both.
- Render a single Case Studies item as static content without Embla hooks, controls, or pagination.

### Fixed

- Keep Label Allentown intrinsically sized for short text while wrapping oversized text inside its available container width.

## 26.10.2-beta.23 — 2026-10-23

### Fixed

- Normalize migrated Callout CTA records with a valid URL and no content relationship back to URL mode during Payload reads.

## 26.10.2-beta.22 — 2026-10-23

### Fixed

- Default Callout CTA Group links to URL so existing URL-backed CTA records remain valid when the polymorphic content selector is introduced.

## 26.10.2-beta.21 — 2026-10-23

### Changed

- Solution List item links and Callout CTA links can now target any configured routeable Payload content collection or an external URL.

## 26.10.2-beta.20 — 2026-10-23

### Changed

- Replaced Solution List Allentown's generic JSON Payload fields with native localized Intro, repeatable Item, Page-or-URL destination, and standardized Callout/CTA Group fields.
- Updated Callout Allentown to consume the reusable CTA Group contract.

## 26.10.2-beta.19 — 2026-10-22

### Fixed

- Restored the page-backed Case Studies Payload contract and protected its explicit adapter entrypoints from structural renderer generation.

## 26.10.2-beta.18 — 2026-10-22

### Fixed

- Form Section falls back to a governed JSON form reference when a consumer has no registered `forms` collection, preventing Payload configuration failure while the HubSpot integration remains external.

## 26.10.2-beta.17 — 2026-10-22

### Added

- Added prerelease Payload blocks and adapted renderer props for Solution List Allentown, Process Story Trinity, Form Section Allentown, Comparison Overview Allentown, Density Comparison Allentown, and Featured Insights Allentown.

### Changed

- Classified prerelease block labels as `PRERELEASE` in Payload.
- Preserved the reusable neutral wireframe styling, live catalogue routes, fictional preview content, and component-local label and section styles.

## 26.10.2-beta.15 — 2026-10-22

### Changed

- Added the `Solution List / Allentown` renderer, reusable Callout and Label integrations, responsive TOC, and wireframe-themed label treatment.

## 26.10.2-beta.14 — 2025-08-11

### Added

- Progressive-enhancement interactions for manifest-backed accordions, tabs, case-study carousels and the Insight Index.
- Embla Carousel runtime with accessible controls and a no-JavaScript card-list fallback.
- Pagefind adapter contract with local card-grid fallback for unavailable search indexes.

### Changed

- Generated Astro renderers now embed their manifest field maps and accept adapted component props directly.

## 26.9.26 — 2026-09-28

### Added

- A `prepare` build for consumers installing the package directly from the pinned public GitHub repository.

## 26.9.25 — 2026-09-28

### Added

- Default export conditions for generated Payload and type entrypoints, so Next.js/Turbopack consumers can resolve paired section modules.

### Changed

- Aligned the component package's Payload development dependencies with Payload 3.88.0.
