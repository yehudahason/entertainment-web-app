import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Run after build to guard the static-host contract. Source-only runs may skip
// the generated-file assertions; npm run check builds first.
const base = '/entertainment-web-app/';
const catalog = JSON.parse(readFileSync('src/data.json', 'utf8'));
const exists = (path) => existsSync(path);
describe('deployment contract', () => {
  it('includes all referenced artwork in public assets', () => {
    for (const show of catalog) {
      for (const variant of Object.values(show.thumbnail)) {
        for (const file of Object.values(variant)) expect(exists(`public/${file.replace(/^\.\//, '')}`), file).toBe(true);
      }
    }
  });
  it('configures the repository base', () => {
    expect(readFileSync('vite.config.ts', 'utf8')).toContain(`base: '${base}'`);
  });
  it.skipIf(!exists('dist/index.html'))('generates directly navigable Pages routes and base-prefixed assets', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    expect(html).toContain(`src="${base}assets/`);
    expect(html).toContain(`href="${base}assets/`);
    for (const route of ['movies', 'tv-series', 'bookmarked', 'login', 'sign-up']) expect(readFileSync(`dist/${route}/index.html`, 'utf8')).toBe(html);
    expect(readFileSync('dist/404.html', 'utf8')).toBe(html);
    expect(exists('dist/.nojekyll')).toBe(true);
    for (const match of html.matchAll(/(?:src|href)="\/entertainment-web-app\/([^"]+)"/g)) expect(exists(`dist/${match[1]}`), match[1]).toBe(true);
  });
});
