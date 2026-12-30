# Entertainment web app

![Frontend Mentor challenge preview](./movies.png)

**My solution here [Live site](https://yehudahason.github.io/entertainment-web-app/)**

**[Frontend Mentor challenge Entertainment web app](https://www.frontendmentor.io/challenges/entertainment-web-app-J-UhgAW1X)**

A responsive movie and TV series catalog built with **React, TypeScript, Vite and Tailwind CSS**. The supplied Frontend Mentor design and local catalog data are the foundation of this portfolio project.

## Features

- Home with a horizontally scrollable trending rail and recommended shows.
- Dedicated Movies, TV Series and Bookmarked pages.
- Title search scoped to the active page, with shareable search URLs.
- Persistent bookmarks using local storage, synchronized across open tabs, with safe in-memory fallback if storage is unavailable.
- Responsive imagery and layouts for desktop, tablet and mobile, using the supplied artwork.
- Accessible navigation, keyboard focus, labeled controls, live search/bookmark feedback and native preview dialog.
- Optional login and sign-up design screens with client-side form validation. These are **UI demos only**, not real authentication. No credentials are stored or submitted.
- Play opens a metadata preview, not a video player: the challenge supplies thumbnails, not playable media.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, including `/entertainment-web-app/`.

```sh
npm test          # Run unit, component, accessibility and deployment-contract tests
npm run check     # Type-check/build first, then run all tests
npm run preview   # Preview the generated production build
```

## GitHub Pages deployment

The project is configured for the repository `entertainment-web-app` and base URL `/entertainment-web-app/`.

1. Create the GitHub repository and push the project to it. Do not commit the premium Figma download; it is ignored.
2. Run `npm ci`, then `npm run deploy` to publish `dist` to the `gh-pages` branch. The predeploy script runs the build and tests.
3. In GitHub → Settings → Pages, choose **Deploy from a branch**, branch `gh-pages`, folder `/ (root)`.
4. Your project should be available at `https://<github-username>.github.io/entertainment-web-app/`.

The build generates an `index.html` for each known route plus a `404.html` fallback so direct URL navigation and refresh work without hash-based routing. The CI workflow tests and builds on source-branch pushes and pull requests; it ignores the generated `gh-pages` branch and does not publish automatically. The deploy script also removes any stale `.github` workflows from the generated branch.

## Project structure

- `src/components/`: reusable UI, navigation, card, search, dialog and auth screens.
- `src/features/`: typed catalog data, filtering and bookmark logic.
- `src/index.css`: Tailwind theme tokens, responsive layout and interaction styles.
- `public/assets/`: supplied images and icons.
- `tests/`: Vitest, Testing Library, axe-core, color contrast and Pages build checks.

## Design and verification

The included Figma measurements informed the layout at 1440px, 768px and 375px. Outfit is loaded from Google Fonts, with system fallbacks when the font is unavailable. The red action buttons use dark text rather than the original white text to meet AA text contrast. The catalog content and initial bookmarks come from the challenge JSON rather than hard-coding Figma sample entries.

Automated axe checks run in JSDOM and cover accessibility structure, not browser-rendered color contrast. Solid color contrast tests read the authored CSS declarations and design tokens. Regression tests also cover editing the middle of a search query, page heading levels, cross-tab bookmark synchronization and the forced-colors CSS fallback.

For visual/keyboard regression testing in a browser, compare these widths with the local Figma file, tab through the sidebar and cards, scroll the trending track, open and dismiss the native dialog with Escape, and check the live search and bookmark updates. Open two tabs and change different bookmarks in each, then reload to verify persistence. Test Windows high contrast/forced colors (or browser emulation) to verify that navigation, active-page borders, bookmark states and keyboard focus remain visible. Browser screenshot comparison and real screen-reader testing are still recommended.

Bookmark storage retains existing saved lists from the earlier version as a baseline. Individual show overrides are stored separately so updates to different titles cannot overwrite each other; changes are synchronized through storage events without writing back on receipt.

The original challenge brief is preserved in [CHALLENGE.md](CHALLENGE.md).

Design and challenge by [Frontend Mentor](https://www.frontendmentor.io/).

## Author

Coded by [Yehuda Hason](https://github.com/yehudahason).
