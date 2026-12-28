import { describe, expect, it } from 'vitest';
import { BOOKMARK_KEY, bookmarkItemKey, defaultBookmarks, filterShows, readBookmarks, shows, toggleBookmark } from '../src/features/catalog';

describe('catalog selection and storage', () => {
  it('includes all 29 supplied shows and 5 trending entries', () => {
    expect(shows).toHaveLength(29);
    expect(shows.filter((show) => show.isTrending)).toHaveLength(5);
  });
  it('uses the supplied default bookmarks', () => {
    expect(defaultBookmarks().size).toBe(10);
    expect(readBookmarks(localStorage)).toEqual(defaultBookmarks());
  });
  it('scopes category pages and excludes unbookmarked shows', () => {
    expect(filterShows('movies', defaultBookmarks()).every((show) => show.category === 'Movie')).toBe(true);
    expect(filterShows('tv-series', defaultBookmarks()).every((show) => show.category === 'TV Series')).toBe(true);
    expect(filterShows('bookmarked', defaultBookmarks())).toHaveLength(10);
  });
  it('searches case-insensitively and trims surrounding spaces', () => {
    expect(filterShows('home', defaultBookmarks(), ' eArTh ').map((show) => show.title)).toEqual(['Beyond Earth', 'Earth’s Untouched']);
    expect(filterShows('bookmarked', defaultBookmarks(), 'earth').map((show) => show.title)).toEqual(['Earth’s Untouched']);
    expect(filterShows('tv-series', defaultBookmarks(), 'earth')).toEqual([]);
  });
  it('does not mutate previous bookmark state', () => {
    const prior = defaultBookmarks();
    const next = toggleBookmark(prior, 'Beyond Earth');
    expect(prior.has('Beyond Earth')).toBe(false);
    expect(next.has('Beyond Earth')).toBe(true);
    expect(toggleBookmark(next, 'Beyond Earth')).toEqual(prior);
  });
  it('persists an intentionally empty set and ignores unknown titles', () => {
    localStorage.setItem(BOOKMARK_KEY, '[]');
    expect(readBookmarks(localStorage).size).toBe(0);
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(['Beyond Earth', 'Unknown title']));
    expect([...readBookmarks(localStorage)]).toEqual(['Beyond Earth']);
  });
  it('handles corrupt or blocked storage safely', () => {
    localStorage.setItem(BOOKMARK_KEY, '{oops');
    expect(readBookmarks(localStorage)).toEqual(defaultBookmarks());
    localStorage.setItem(BOOKMARK_KEY, '[42]');
    expect(readBookmarks(localStorage)).toEqual(defaultBookmarks());
    expect(readBookmarks({ getItem: () => { throw new Error('blocked'); } })).toEqual(defaultBookmarks());
  });
  it('overlays individual bookmark changes without discarding the legacy list', () => {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(['Beyond Earth', 'Bottom Gear']));
    localStorage.setItem(bookmarkItemKey('Beyond Earth'), '0');
    localStorage.setItem(bookmarkItemKey('Earth’s Untouched'), '1');
    localStorage.setItem(bookmarkItemKey('Bottom Gear'), 'invalid');
    expect(readBookmarks(localStorage)).toEqual(new Set(['Bottom Gear', 'Earth’s Untouched']));
  });
});
