# ShelfSpace

ShelfSpace is a frontend application for organizing and sharing personal collections on virtual shelves. Users can browse collectors, manage shelves and items, save interesting finds, follow other collectors, and upload their own images through a dark antique-gold interface.

## Technology stack

- React 19
- TypeScript 5
- Vite 6
- React Router 6
- Plain CSS with semantic design tokens
- Storybook 8 for the reusable UI kit
- IndexedDB for persistent application data and uploaded images
- localStorage for the lightweight demo session
- Node.js test runner via `tsx`, jsdom, and Storybook interaction tests

## Installation

Requirements:

- Node.js 22 or newer
- npm

Clone or download the repository, open a terminal in the project root, and install the locked dependencies:

```sh
npm ci
```

## Run the application

```sh
npm run dev
```

Open the URL printed by Vite, normally:

<http://localhost:5173>

Demo account:

- Email: `demo@shelfspace.app`
- Password: `ShelfSpace123`

## Run Storybook

In a separate terminal in the project root:

```sh
npm run storybook
```

Open:

<http://localhost:6006>

Press `Ctrl+C` in either terminal to stop its server.

## Tests and builds

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint |
| `npm test` | Run service, UI, and Storybook tests |
| `npm run build` | Type-check and create the production application build |
| `npm run preview` | Preview the production application build locally |
| `npm run build-storybook` | Build the standalone Storybook |

## Data persistence

ShelfSpace currently works without a backend server.

Application data is persisted locally using the browser's IndexedDB database:

`ShelfSpaceDB`

The database stores the current ShelfSpace domain state, including data such as:

- users and profiles
- shelves
- items
- saved items
- followers and following
- social interactions
- uploaded shelf covers
- uploaded item images
- uploaded profile avatars

Item categories come from a fixed catalog shared by the item forms and Search. Tags are optional and describe specific details. Existing custom categories without a match become tags on items in Other.

Uploaded local images are stored as binary Blobs rather than Base64 strings.

External and bundled images continue to use their normal URLs.

Changes such as creating, editing, and deleting content survive:

- page refreshes
- browser restarts

Data belongs to the current browser profile and site origin and is not synchronized between different devices.

## Session persistence

The current demo session is stored separately in localStorage using:

`shelfspace_session_v1`

Only the current user identifier is stored.

Passwords and uploaded images are not stored in localStorage.

This allows the user to stay signed in after refreshing or reopening the application.

Logging out removes the stored session.

## Reset demo data

Use **Reset demo data** in the footer to return ShelfSpace to its original demo state.

Viktor Shchur's demo profile has 30 items across three shelves. Existing demo profiles receive the updated collection on reload, and a fresh demo includes eight Saved items.

Resetting:

- restores the original seed data
- removes locally created or edited content
- removes uploaded images
- resets social changes
- signs the current user out

The reset only affects ShelfSpace data and does not clear unrelated browser storage.

## Main functionality

### Search

Open **Search** with empty filters to browse the demo dataset.

The initial seed contains:

- 25 items
- 20 shelves
- 18 collectors

Each result group initially displays up to 8 results.

Use **Show more** to reveal additional results.

Result groups can also be collapsed and reopened independently.

Try the `travel` tag to see a smaller filtered result set.

### Profile

The profile contains separate content tabs for:

- Shelves
- Items
- Saved

Followers and Following are displayed as social statistics in the profile header.

Click **Followers** or **Following** to open the Connections dialog.

Inside the dialog you can:

- switch between Followers and Following
- scroll through larger user lists
- use existing follow/unfollow controls
- close the dialog with the `×` button or `Escape`

### Shelves and items

Users can:

- create shelves
- add items
- edit existing items
- delete items
- upload item images
- edit profile information
- upload a profile avatar
- save items
- follow collectors

Changes are persisted in IndexedDB.

When creating a shelf, you can upload a cover or enter an image URL. On a shelf you own, **Edit shelf** lets you edit its details and reorder items. Removing a custom cover restores the default image. The item arrows move one place at a time. To jump to a position, enter its number and press Enter or leave the field. **Save changes** saves the details and order while keeping edit mode open. **Done editing** saves and exits, and **Cancel** discards unsaved edits.

## Manual verification

ShelfSpace normally runs at:

<http://localhost:5173>

Sign in using:

`demo@shelfspace.app`

Password:

`ShelfSpace123`

Recommended verification flow:

1. **Search**
   - Leave filters empty.
   - Verify Items, Shelves, and Collectors initially show no more than 8 results.
   - Press **Show more**.
   - Collapse and reopen a result group.
   - Test the `travel` tag.

2. **Profile**
   - Open **Followers** or **Following**.
   - Switch between the two tabs inside the dialog.
   - Scroll through the list.
   - Close the dialog using `×` or `Escape`.

3. **Persistence**
   - Create a shelf.
   - Add an item using **Upload image**.
   - Edit the item using the pencil action.
   - Upload a profile avatar.
   - Save an item.
   - Follow a collector.
   - Refresh the page.
   - Close and reopen the browser.
   - Verify that the login state, changes, and uploaded images remain.

4. **Deletion and session**
   - Delete a test item.
   - Refresh and confirm that the item remains deleted.
   - Log out.
   - Refresh and confirm that the session remains signed out.

5. **Cleanup**
   - Use **Reset demo data** in the footer.
   - Verify that the original demo state is restored.

## Automated verification

Run:

```sh
npm run lint
npm test
npm run build
npm run build-storybook
```

The current project has been verified with ESLint, automated tests, the production build, and the Storybook production build.
