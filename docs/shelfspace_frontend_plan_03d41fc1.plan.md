---
name: ShelfSpace frontend plan
overview: "Build a greenfield React + TypeScript + Vite frontend for ShelfSpace in the empty workspace: a dark antique-gold UI kit with Storybook, sitemap routes, and the full add-item user flow on an in-memory service that can later be swapped for an ASP.NET Core API."
todos:
  - id: scaffold
    content: Scaffold Vite, React, TypeScript, React Router, and Storybook in the empty ShelfSpace workspace
    status: pending
  - id: tokens
    content: Add dark antique-gold CSS tokens (primitive + semantic), type scale, spacing, radius, border, shadow, and foundations stories
    status: pending
  - id: ui-kit
    content: Build Button, Input, Navigation, ItemCard, ShelfCard, Avatar, ProfilePreview, and supporting kit components with all required states and stories
    status: pending
  - id: services
    content: Add domain types, ShelfSpaceApi, in-memory mock, and an unwired HTTP implementation for a future ASP.NET Core API
    status: pending
  - id: auth-flow
    content: Implement login/registration, session guards, and the authorization error end state
    status: pending
  - id: shelves-flow
    content: Implement profile, edit profile, my shelves, shelf view, and the add-itІem validate/cancel/save flow
    status: pending
  - id: explore-social
    content: Implement explore, saved, other user profile, item details, and lightweight follow, reaction, and comments
    status: pending
  - id: verify
    content: Walk the full lab 2 flow in the browser and check Storybook states before calling the work done
    status: pending
isProject: false
---

# ShelfSpace implementation plan

The [ShelfSpace](c:\Users\grets\OneDrive\Desktop\Dark dungeon\Course_4_Semester_1\UI_UX\ShelfSpace) workspace is empty. Lab 2 chose code (Cursor) over Figma. This plan only covers the frontend prototype. It does not fill in the unfinished Part 4 text of the lab report.

## What the sources require

**Product (lab 1 PRD, v1 only).** Collectors keep physical items on virtual shelves, show them, browse other collectors, save items, and open profiles. v1 functions: profile, shelves, add item (photo, name, description, category, tags), browse others, lightweight social actions (follow, reaction, comment), saved items, search/explore.

**Explicitly out of scope.** Communities, content feed of followed users, 3D shelves, AR, object recognition, background removal, free-form drag-and-drop shelf layout, recommendation algorithms, real authentication, and a database. Do not add commerce, messaging, or a second hierarchy of cabinets inside shelves.

**Sitemap (lab 2, figure 1).** Depth stays as approved: ShelfSpace → Login/Registration; My Profile → Edit Profile, My Shelves, Saved; My Shelves → View Items, Add Item; Search/Explore → View Shelf, User Profile, View Item. Lecture 7 asks for about 2–3 levels and one home per PRD function. The PRD’s “cabinet, then shelf inside it” is **not** a third navigation level. One `Shelf` is the collection. An item may store an optional position/location string.

**Required flow (lab 2, figure 2), demonstrable in the app:**

```mermaid
flowchart TD
  openApp[Open ShelfSpace] --> authed{Authenticated?}
  authed -->|No| login[Login or Registration]
  login --> ok{Login successful?}
  ok -->|No| authError[Authorization error end state]
  ok -->|Yes| profile[My Profile]
  authed -->|Yes| profile
  profile --> shelves[My Shelves]
  shelves --> addItem[Add Item form]
  addItem --> valid{Data valid?}
  valid -->|No| errors[Show validation errors and stay on form]
  errors --> addItem
  valid -->|Yes| saveChoice{Save?}
  saveChoice -->|No| cancelled[Cancellation end state]
  saveChoice -->|Yes| success[Item added to the shelf]
```

**UI (lecture 6).** One accent per screen (aged gold). Semantic success, error, and warning always paired with text or an icon. Sans-serif body text, at most two typefaces, about three sizes visible at once, left alignment, 4/8 px spacing, proximity of label to field, shared regions for cards, no decorative frames that look clickable.

**UI kit and Storybook (lecture 9, lab 2 part 4, variant B).** CSS custom properties with a primitive palette and a semantic layer (`--color-primary`, not `--red`). Screens are composed only from kit components. One stories file per component, all relevant states. Hover and active are CSS (`:hover` / `:active`), checked in Storybook by interaction, not as props. Disabled, error, and focus are explicit. Lecture also expects focus, and empty / loading / error / success where the component actually has those situations.

## Pages

UI copy follows the Ukrainian sitemap labels. Code identifiers stay English.

- `LoginPage` — login and registration on one screen (mode toggle). Wrong credentials stay here with a field-level authorization error. Success goes to My Profile. Seeded demo account is shown on the screen so the happy path can be walked.
- `ProfilePage` — own profile: avatar, name, bio, interests, shelf previews, short recent activity from the user’s own items. Not a subscription feed.
- `EditProfilePage` — name, avatar, bio, interests. Save and cancel.
- `ShelvesPage` — “Мої шафи”: grid of the current user’s shelves and an entry to add an item.
- `ShelfPage` — view items on one shelf (own or another user’s). Own shelf links to Add Item. Empty state when there are no items.
- `AddItemPage` — image, name, description, category, tags, shelf, optional position. Invalid submit shows errors and stays. Cancel ends in a visible cancellation state and returns to the shelf without saving. Valid save appends the item and shows a success state on that shelf.
- `SavedPage` — items the user saved.
- `ExplorePage` — search by keyword, category, and tag; results are shelves, items, and profiles (Pinterest-style cards, Steam-like dense dark catalog).
- `UserProfilePage` — another collector: same profile layout, follow toggle, their shelves. No edit controls.
- `ItemDetailsPage` — image, name, description, category, tags, shelf, owner. Save, reaction, and a short comment list backed by the mock service.

Top navigation stays flat: Explore, My shelves, Saved, Profile. Logged-out chrome only offers Login.

## Reusable UI kit

Under `src/ui`, one folder per component. Screens must not restyle raw `<button>` or `<input>`.

- `Button` — variants `primary`, `secondary`, `ghost`. States: default, hover, active, focus-visible, disabled. Disabled uses `:hover:not(:disabled)` so hover does not override disabled.
- `Input` — text and textarea. States: default, focus, error (message under the field), disabled. `Field` wraps label, control, and error so proximity stays consistent.
- `Navigation` — top bar, active route, logged-in and logged-out.
- `ItemCard` — image, name, category, owner. Used by shelf, explore, and saved.
- `ShelfCard` — cover, title, item count.
- `Avatar` and `ProfilePreview` — image or initials, name, caption. Profile preview is the compact header used on profiles and explore results.
- `Text` — `h1`, `h2`, `h3`, `body`, `caption` mapped to token classes.
- `Tag` — category and tags. Same component everywhere.
- `StatusMessage` — success, error, warning, with icon plus text. Used for auth error, form errors summary, cancel, and save success.
- `EmptyState` and a small `Spinner` — lecture empty and loading states for shelf, explore, and saved.

## Design tokens

[`src/styles/tokens.css`](src/styles/tokens.css) on `:root`. Dark surfaces only. Gold is the single brand accent. PoE-like decoration stays in borders and a quiet serif page title, not a game HUD.

Primitive examples (final hex tuned for contrast on near-black):

- Neutrals: `--ink-950` through `--ink-100` (page, raised card, border, muted text, primary text).
- Gold: `--gold-300` to `--gold-700` for primary, primary-hover, and focus ring.
- Secondary: a desaturated bronze (`--bronze-400`), used for secondary buttons and metadata, not for large fills.
- Status primitives: green, red, amber, then semantic `--color-success`, `--color-error`, `--color-warning`.

Semantic layer: `--color-primary`, `--color-primary-hover`, `--color-secondary`, `--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-on-primary`.

Typography: Source Sans 3 for UI; Source Serif 4 only for `h1`. Scale: H1 32/40, H2 24/32, H3 18/24, body 16/24, caption 13/18. Weights 400 and 600.

Spacing on a 4 px base: `--space-1` 4 px through `--space-8` 32 px (`--space-n` = n × 4). Layout gaps use 8, 16, 24, 32.

Shape: `--radius-sm` 4 px, `--radius-md` 8 px, `--radius-lg` 12 px. `--border-width` 1 px. One soft shadow for raised cards, `--shadow-sm`. No heavy ornamental frames.

A Storybook foundations page renders the palette, type scale, and spacing so the kit is visible without opening a screen.

## Storybook structure

Storybook 8, CSF3, stories colocated as `Component.stories.tsx`. Sidebar:

- Foundations / Colors, Typography, Spacing
- UI / Button — Primary, Secondary, Ghost, Disabled (hover and active described in docs and exercised on the canvas)
- UI / Input — Default, Focus, Error, Disabled
- UI / Navigation — logged in, logged out, active item
- UI / ItemCard — default, saved
- UI / ShelfCard — default, empty
- UI / Avatar — image, initials
- UI / ProfilePreview
- UI / Tag, StatusMessage (success, error, warning), EmptyState

Decorator applies `tokens.css` and a dark canvas.

## Domain model

[`src/domain/types.ts`](src/domain/types.ts):

- `User` — id, name, email, avatarUrl, bio, interests, followerCount
- `Shelf` — id, ownerId, title, description, coverUrl
- `Item` — id, shelfId, ownerId, name, description, category, tags, imageUrl, position (optional), createdAt
- `Comment` — id, itemId, authorId, text, createdAt
- `Session` — userId or null

No `Community`, `FeedEntry`, or layout-coordinate types.

## Service boundary

Pages and UI import only the API interface, never `mock/data`.

```mermaid
flowchart LR
  pages[Pages] --> api[ShelfSpaceApi]
  api --> mock[InMemoryMockApi]
  api -.-> http[HttpShelfSpaceApi later]
  http -.-> aspnet[ASP.NET Core Web API]
```

- `src/services/types.ts` — `ShelfSpaceApi` methods: `login`, `register`, `logout`, `getSession`, `getUser`, `updateProfile`, `getShelves`, `getShelf`, `getItems`, `createItem`, `search`, `getSaved`, `toggleSaved`, `toggleFollow`, `toggleReaction`, `getComments`, `addComment`.
- `src/services/mock/data.ts` — seed users, shelves, items, comments. One known email/password for the demo path.
- `src/services/mock/mockApi.ts` — mutable in-memory implementation. New items, saves, follows, reactions, and comments live until refresh. Refresh restores seed data. That is intentional: no database.
- `src/services/http/httpApi.ts` — same interface, each method builds a REST path and `fetch`es JSON. Not registered in the factory. Later, only the factory and this file change. Suggested future routes, not implemented now: `POST /api/auth/login`, `GET /api/shelves`, `POST /api/items`, and so on.
- `src/services/index.ts` — `createApi()` returns the mock. A React context provides it.

Validation of the add-item form stays in the page (required image, name, description, category, shelf; tags and position optional) so the user sees errors before save. The mock service rejects an incomplete `createItem` payload as a second guard.

## Route map

React Router. Unknown shelf or item ids render a not-found status, not a blank page.

- `/login` — Login / Registration
- `/profile` — My Profile (redirect to `/login` when logged out)
- `/profile/edit` — Edit Profile
- `/shelves` — My Shelves
- `/shelves/:shelfId` — View shelf (own or another user’s)
- `/shelves/:shelfId/add` — Add Item (own shelves only)
- `/saved` — Saved
- `/explore` — Search / Explore
- `/users/:userId` — User Profile
- `/items/:itemId` — View Item

Guards: guest hitting a private route goes to `/login`; a logged-in user hitting `/login` goes to `/profile`.

## Folder architecture

```text
src/
  main.tsx
  app/App.tsx
  app/router.tsx
  app/providers/ApiProvider.tsx
  app/providers/SessionProvider.tsx
  styles/tokens.css
  styles/global.css
  domain/types.ts
  services/types.ts
  services/index.ts
  services/mock/data.ts
  services/mock/mockApi.ts
  services/http/httpApi.ts
  ui/Button|Input|Navigation|ItemCard|ShelfCard|Avatar|ProfilePreview|Text|Tag|StatusMessage|EmptyState
  pages/LoginPage|ProfilePage|EditProfilePage|ShelvesPage|ShelfPage|AddItemPage|SavedPage|ExplorePage|UserProfilePage|ItemDetailsPage
```

Vite, TypeScript, React Router, Storybook. Plain CSS, no component library, so tokens stay the styling source.

## Implementation order

1. Scaffold Vite + React + TypeScript + React Router + Storybook in the empty workspace.
2. Add tokens, global dark styles, and the foundations stories.
3. Build kit components and their stories, including every required state.
4. Add domain types, seed data, `ShelfSpaceApi`, and the in-memory mock. Leave `httpApi.ts` unwired.
5. Session provider and login/registration with success and authorization-error end states.
6. My Profile, Edit Profile, My Shelves, Shelf view.
7. Add Item with validation, cancel, and success, then confirm the new item is on the shelf.
8. Explore, other user profile, item details, saved, follow, reaction, comments.
9. Browser pass of the full lab 2 flow, plus Storybook states. Fix anything that breaks navigation or contrast.

## Requirement check

Covered: five core screens plus the remaining sitemap nodes; the exact auth and add-item branches, including three end states (auth error, cancel, success); tokens for primary, secondary, neutral, success, error, warning, H1–H3, body, caption, 4 px spacing, radius, border, shadow; Button and Input states; shared cards, avatar, profile preview, navigation; Storybook per component; pages do not touch mock data; TypeScript entities; service swap point for ASP.NET Core.

Included because lecture 9 requires them and the prompt’s minimum list does not name them: visible focus, empty and loading stories, semantic names, two-layer tokens.

Not in this build, on purpose: communities, feed, 3D, AR, recognition, background removal, drag-and-drop layout, recommendations, real auth, database, persistence after refresh, and the unfinished lab-report write-up.
