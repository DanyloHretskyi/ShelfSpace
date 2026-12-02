# UX refinement verification

## Quick item creation from the profile (UX-04)

**+ Add new item** opens the item form from the **Items** tab of your own profile. Choose one of your shelves or create a shelf in the form. Saving or canceling returns to **Items**. Canceling discards the item draft.

The profile and shelf use the same bottom-left notification. Saving an item or its edits shows a green confirmation. Canceling shows a neutral confirmation. Both disappear after three seconds. The DOM walkthrough verifies shelf selection, saved items, canceled drafts, and the notification tones and timeout.

## Focused navigation refinement — 2026-11-05

Shelf ordering now appears only after selecting Edit shelf. Done editing hides the controls; changes remain in the existing mock state. Item Back returns to the containing shelf, and shelf Back returns to its owner's profile with the Shelves tab selected. Profile content is contained in a separate panel. All shelves shortcuts and Add item shortcuts outside individual shelves were removed; the retained `/shelves` route remains available when explicitly opened. Profile's Shelves panel provides + Create new shelf. The brand links to Search, and navigation targets are wider. Search uses existing categories and independently collapsible result groups, initially expanded; loaded content stays mounted.

Integration checks cover the hierarchy and back links, ownership, shelf creation, the absence of ordering controls during browsing, edit-mode reordering and persistence, brand navigation, and independently collapsing groups without losing loaded nodes or changing the URL. Four ResultGroup stories cover expanded, collapsed, keyboard, and empty states. The suite now contains 100 checks and the Storybook catalog contains 79 stories. The historical manual-browser limitations below remain separate from these automated behavior checks.

The approved architecture, dark antique-gold theme, React Router routes, in-memory API boundary, and Storybook 8 are retained. This refinement adds named shelf positions, item editing and ordering, inline shelf/category/position creation, square visual grids, icon navigation, image and avatar source selection, clearer profiles, and English copy.

## Lecture 9 audit

Source: [Lecture 9: Design systems and UI-kit](<Лекція 9. Design systems та UI-kit.pdf>). All 16 scanned slides were read visually. The relevant course criteria are on slides 4–5, 7–14, and 15. This is the code option (Variant B); a Figma library is not required for this option.

| Course requirement | Implementation and evidence |
| --- | --- |
| Primary, secondary, neutral, success, error, warning | Primitive and semantic CSS layers in `src/styles/tokens.css`; explicit `--color-neutral`; Foundations/Colors stories. Status messages pair color with text and an icon. |
| H1–H3, body, caption, size/weight/line-height | `Text` consumes typography tokens; Foundations/Typography and UI/Text document the scale. Source Serif 4 is reserved for H1; Source Sans 3 is used for the UI. |
| Spacing in multiples of 4/8, radius, border, shadow | Existing spacing and shape tokens retained; Foundations/Spacing shows the scale and shape examples. |
| Reusable components build screens | Button, Input/Field/Textarea/Select, Navigation, ItemCard, ShelfCard, Avatar, ProfilePreview, Text, Tag, StatusMessage, EmptyState, Spinner are retained. New ImagePicker, InlineCreate, ProfileHeader, Icon, and ItemOrderControls reuse the kit. Domain-specific form composition remains in pages. |
| Default, hover, active, focus, disabled | Interactive components use CSS pseudo-classes and native disabled attributes. Button stories document real hover/active interaction; Focus stories cover buttons, text inputs, textareas, and selects. Link/card/navigation focus uses the shared focus-visible ring. Disabled buttons exclude hover/active styles. |
| Error, success, loading, empty where applicable | Input errors; StatusMessage success/error/warning; EmptyState and Spinner; Button loading; InlineCreate validation/service error/success/loading/disabled; ImagePicker empty/error/disabled/upload/URL/avatar examples; ItemOrderControls boundaries/loading. |
| One stories file per reusable component family | Existing colocated files retained and extended. New reusable kit components each have a colocated stories file. Input's field, textarea, and select variants share its stories file; ButtonLink is documented with Button. |
| Props describe variants; hover/active stay in CSS | No fake hover/active props or duplicate state components. Semantic variants and controlled values remain regular props. |
| Storybook live catalog and at least 4–5 navigable screens | Existing sitemap screens remain, with Edit item added to support position changes. Storybook production build covers the complete catalog. Manual canvas checks are recorded separately below. |

Implementation coverage of the Lecture 9 code requirements is present. Live visual verification is a separate gate, not inferred from a successful Storybook build.

## Automated verification

- `npm run lint`: passed.
- `npm test`: 94 passing checks, including service/validation tests, the real-App integration walkthrough, and all 75 Storybook stories with their declared play interactions.
- `npm run build`: passed after correcting Storybook query typings.
- `npm run build-storybook`: passed; generated catalog contains 75 stories and 17 component documentation entries.
- No Ukrainian/Cyrillic user-facing strings remain in application sources, Storybook stories, HTML metadata, or local item illustrations.

The DOM integration walkthrough renders the real App and exercises:

1. Guest private-route redirect, wrong-password authorization error, demo login.
2. Required add-item errors and staying on the form; cancel without saving a draft.
3. Creating and immediately selecting a shelf, custom category, and named position.
4. Saving using only an image URL; editing position; saving another item using only a local upload.
5. Reordering existing items and checking the top boundary.
6. Saved items, reaction, comment, search, follow/unfollow.
7. Avatar URL preview/save, avatar upload/save, and logout guard.

Service tests additionally check ownership restrictions, duplicate/empty entries, positions belonging to the selected shelf, category search, ordering in both directions, moving between shelves, profile updates, reset behavior, and the unwired HTTP adapter contract.

The portable Storybook tests render all stories with the router decorator and execute their declared play checks. They verify focus, errors, upload input behavior, inline creation, and ordering controls. They do not reproduce CSS hover/active appearance or a real browser's layout and image decoding. The PNG upload fixture was separately decoded to validate its image data.

## Manual browser gate

Partial. The user restored Chrome and opened the app. Native captures were inspected at a 1024 px desktop viewport: the shelf showed square image-first cards, position labels, Move up/Move down controls and status feedback; the profile showed the loaded avatar, display name, bio, shelf/item/follower counters, active Profile navigation, icon actions, and square shelf previews. No clipping or overlap was seen in those captures.

The browser connector remained unavailable. Native input then repeatedly refused clicks/keys with “user input was detected in this window,” including after the user confirmed the window was idle and fresh accessibility/screenshot captures were taken. The full manual interaction walkthrough, mobile layout, and real Storybook hover/active checks could not be completed. These are tooling limits, not passing manual results. The original plan's verification todo remains unsigned.

Required manual checks: Lab 2 auth/invalid/cancel/save flow; navigation and profile counters; square grids at desktop/mobile widths; inline creation; position editing and ordering; decoded upload/URL images and avatar preview; Storybook foundation and interaction states, especially real mouse hover/active and keyboard focus.

## Prototype limits

At the time of this evaluation, data reset on refresh. The current IndexedDB and reset behavior is documented in the [README](../README.md#mock-data). Positions are named locations/groupings, not exclusive occupancy constraints. Ordering is explicit and per shelf; there are no coordinates or drag-and-drop. Remote image URLs depend on the host being reachable and allowing image display. Local uploads accept JPG, PNG, and WebP up to 5 MB. The backend adapter remains unwired. The Node 18.17.1 installation is below the lint toolchain's declared minimum; use Node 20.9+ for a supported local environment.
