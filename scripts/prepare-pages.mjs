import { copyFile, mkdir, writeFile } from 'node:fs/promises';

// GitHub Pages serves static files. Emit an entry point for each SPA route so
// reopening a bookmark or refreshing a page does not produce a 404.
for (const route of ['movies', 'tv-series', 'bookmarked', 'bookmarked-shows', 'login', 'sign-up']) {
  await mkdir(`dist/${route}`, { recursive: true });
  await copyFile('dist/index.html', `dist/${route}/index.html`);
}
await copyFile('dist/index.html', 'dist/404.html');
await writeFile('dist/.nojekyll', '');
