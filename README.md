# ShelfSpace

A frontend prototype for organizing and sharing personal collections on virtual shelves. Browse collectors, save finds, and manage your own shelves and items through a dark antique-gold interface.

## Technology stack

- React 19, TypeScript 5, and Vite 6
- React Router 6
- Plain CSS with semantic design tokens
- Storybook 8 for the reusable UI kit
- Node.js test runner via `tsx`, jsdom, and Storybook interaction tests

## Installation

Requirements: Node.js 22 or newer and npm.

Clone or download the repository, open a terminal in the project root, and install the locked dependencies:

```sh
npm ci
```

## Run the application

```sh
npm run dev
```

Open the URL printed by Vite, normally <http://localhost:5173>.

You can sign in with the demo account `demo@shelfspace.app` using the password `ShelfSpace123`.

## Run Storybook

In a separate terminal in the project root:

```sh
npm run storybook
```

Open <http://localhost:6006>. Press Ctrl+C in either terminal to stop its server.

## Tests and builds

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm test` | Run service tests, the application DOM walkthrough, and Storybook rendering and interaction tests. |
| `npm run build` | Type-check and build the application into `dist/`. |
| `npm run preview` | Serve the application build locally after running `npm run build`. |
| `npm run build-storybook` | Build standalone Storybook into `storybook-static/`. |

## Mock data

ShelfSpace stores its demo data and changes in this browser's IndexedDB database, `ShelfSpaceDB` (version 1). A single `application` store holds the domain state and a separate record of salted local registration verifiers. Item photos and avatars are stored as binary Blobs, while external and bundled images keep their URLs. The demo has no backend or real authentication service.

The browser stores the current user ID separately under `shelfspace_session_v1` in localStorage. Use **Reset demo data** in the footer to restore the original seed, remove changes and uploads, and sign out. Data belongs to the current browser profile and origin.

Sign in with the demo account and open **Search** with empty filters to try **Show more** in all three groups. The seed dataset contains 25 items, 20 shelves, and 18 collectors. Try the `travel` tag to see a smaller set of matches. In **Profile**, open **14 followers** or **14 following** to try the scrollable lists and follow controls.
