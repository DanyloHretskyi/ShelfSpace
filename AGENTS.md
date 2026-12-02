# ShelfSpace — Agent Instructions

## Project Overview

ShelfSpace is a social platform for collectors that allows users to organize personal collections, showcase collectible items, discover other collectors, and interact with their content.

The current implementation is a React frontend developed as part of a university UI/UX course.

The current development phase focuses on Practical Assignment 3: improving functionality, usability, responsiveness, accessibility, and preparing the application for deployment.

## Technology Stack

- React 19
- TypeScript
- Vite
- React Router
- Plain CSS with semantic design tokens
- Storybook 8
- Node.js test runner, jsdom, and Storybook interaction tests

Preserve the existing technology stack unless a change is explicitly requested and justified.

## Project Structure

| Path | Responsibility |
|---|---|
| `src/app/` | Application initialization, routing, providers, and shared hooks |
| `src/domain/` | Domain models and types |
| `src/pages/` | Application screens, forms, and screen-specific logic |
| `src/services/` | API contracts and implementations |
| `src/services/mock/` | In-memory API and demonstration data |
| `src/services/http/` | HTTP API adapter for future backend integration |
| `src/ui/` | Reusable UI-kit components and component stories |
| `src/ui/kit.css` | Shared UI component styles |
| `src/styles/tokens.css` | Primitive and semantic design tokens |
| `src/styles/global.css` | Global styles and application layouts |
| `src/stories/` | Storybook design foundations |
| `.storybook/` | Storybook configuration |
| `tests/` | Automated tests |
| `docs/` | Project documentation and evaluation results |
| `public/images/` | Static images and visual assets |

## Architecture Rules

- Preserve the separation between UI components, application pages, domain models, and data services.
- Reuse existing components before creating new ones.
- Keep shared UI components independent of screen-specific business logic where possible.
- Prefer component composition and props over duplicating similar components.
- Keep local state close to the components that use it.
- Use existing React Context providers for shared API access and session state.
- Reuse `useLoad` for asynchronous data loading and related states where appropriate.
- Avoid introducing additional state management libraries without a demonstrated need.
- Access application data through the `ShelfSpaceApi` contract rather than directly modifying mock data from UI components.
- Preserve the separation between the mock API and HTTP API implementations.

The current application uses `InMemoryMockApi`. Do not introduce a real backend, database, authentication service, or persistent storage unless explicitly requested.

## UI-kit and Design System

Preserve the existing visual identity:

- Dark surfaces with warm antique-gold accents.
- Source Serif 4 for primary headings.
- Source Sans 3 for body text and interface elements.
- Image-focused presentation of collections and collectible items.

When implementing UI changes:

- Use existing semantic design tokens instead of hardcoded colors.
- Reuse the established typography, spacing, border radius, and shadow tokens.
- Extend existing components through props and variants when different presentations are required.
- Preserve applicable default, hover, active, focus, disabled, loading, error, success, and empty states.
- Add or update Storybook stories when introducing or modifying reusable component variants.
- Keep component behavior consistent across application screens.

Do not redesign the entire application when addressing a localized UX problem.

## Usability and Visual Layout

- Prioritize collections and collectible items as the main content of the application.
- Maintain a clear visual hierarchy between primary and secondary actions.
- Avoid unnecessarily large containers, excessive spacing, and oversized secondary content.
- Improve information density without sacrificing readability or accessibility.
- Make frequently used functionality easy to discover.
- Minimize unnecessary interactions and mandatory form fields.
- Provide clear feedback after important user actions.
- Preserve user control, including cancellation and error recovery.
- Clearly distinguish different types of information, such as categories and tags.

Use the documented UX evaluation findings as the basis for requested improvements.

Do not introduce unrelated features or redesign decisions outside the task scope.

## Responsive Design

- Support desktop and mobile layouts.
- Reuse existing CSS Grid, Flexbox, and media query patterns.
- Choose breakpoints based on layout requirements rather than specific device models.
- Prevent unintended horizontal overflow and clipped content.
- Ensure long names, descriptions, tags, and other user-generated content do not break layouts.
- Maintain readable typography and sufficiently large interactive targets.
- Preserve access to all essential functionality on narrow screens.
- Do not disable scrolling to hide layout problems.
- Do not rely on browser zoom reduction to make layouts usable.

When verifying layout changes, check representative viewport widths, including 320px, 390px, 768px, 1024px, and 1440px.

## Accessibility

Target the accessibility requirements of Assignment  and applicable WCAG 2.2 AA criteria.

- Prefer native semantic HTML elements.
- Use buttons for actions and links for navigation.
- Preserve visible keyboard focus indicators.
- Ensure the main user flow can be completed using only a keyboard.
- Maintain a logical focus order and avoid keyboard traps.
- Preserve skip navigation and appropriate focus management after route changes.
- Associate form labels with their corresponding controls.
- Provide meaningful and actionable validation messages.
- Use appropriate alternative text for informative images and empty alternative text for purely decorative images.
- Use ARIA attributes where native HTML semantics are insufficient.
- Do not communicate information through color alone.
- Maintain a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text, according to WCAG AA criteria.
- Verify relevant non-text contrast requirements for interactive components and their states.
- Preserve support for reduced-motion preferences.

Automated accessibility checks do not replace manual verification.

## UX Evaluation

UX findings are documented in:

`docs/practical-3/ux-heuristic-evaluation.md`

When addressing documented UX issues:

- Reference the corresponding issue IDs.
- Preserve existing before screenshots and evaluation evidence.
- Implement changes that address the documented problems.
- Verify the affected scenarios after implementation.
- Capture after screenshots when browser tools are available.
- Update the documented issue status only after verification.
- Distinguish confirmed problems from assumptions and potential improvements.

Do not invent usability testing results, accessibility scores, screenshots, or user feedback.

## Development Commands

Install locked dependencies:

```bash
npm ci
```

Run the application:

```bash
npm run dev
```

Run Storybook:

```bash
npm run storybook
```

Run automated checks:

```bash
npm run lint
npm test
npm run build
npm run build-storybook
```

Preview the production application:

```bash
npm run preview
```

## Testing and Verification

After making changes:

1. Run relevant automated tests.
2. Run ESLint.
3. Run the application production build.
4. Verify Storybook rendering and build when UI-kit components or their configuration are affected.
5. Manually verify affected user flows, responsive layouts, and accessibility behavior when browser tools are available.

Update or add tests when changing validation rules, data contracts, component behavior, or user flows.

Do not remove or weaken existing tests merely to make verification pass.

Never claim that a test or audit passed unless it was actually executed successfully.

If a verification step cannot be performed, explicitly report the limitation.

## Workflow

Before implementation:

- Inspect the relevant source files and documentation.
- Understand the existing behavior and identify the cause of the problem.
- Determine which existing components, services, and tokens can be reused.
- Identify affected tests and related user flows.

During implementation:

- Keep changes focused on the requested task.
- Avoid unrelated refactoring.
- Avoid unnecessary dependencies.
- Preserve existing functionality unless the requested change requires otherwise.
- Do not overwrite unrelated user changes.
- Do not commit credentials, secrets, or private user data.

After implementation, provide a concise summary containing:

- Changes implemented.
- Files modified.
- Architectural or UX decisions.
- Tests and verification results.
- Remaining limitations or unresolved issues.

Do not create commits, push changes, or deploy the application unless explicitly requested.

## Documentation

Keep the README, architecture documentation, Storybook stories, and relevant evaluation documents consistent with the actual implementation.

Document significant architectural changes and deviations from previously agreed requirements.

Treat project documentation as context for the current task, but do not implement every documented future feature automatically.