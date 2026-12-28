import source from '../data.json';

export type Category = 'Movie' | 'TV Series';
export type Page = 'home' | 'movies' | 'tv-series' | 'bookmarked';
export interface Show {
  title: string;
  thumbnail: {
    regular: { small: string; medium: string; large: string };
    trending?: { small: string; large: string };
  };
  year: number;
  category: Category;
  rating: string;
  isBookmarked: boolean;
  isTrending: boolean;
}

export const shows: readonly Show[] = source.map((show) => {
  if (show.category !== 'Movie' && show.category !== 'TV Series') {
    throw new Error(`Invalid category: ${show.category}`);
  }
  return { ...show, category: show.category };
});

export const pages = {
  home: { label: 'Home', path: '/', icon: 'home', placeholder: 'Search for movies or TV series' },
  movies: { label: 'Movies', path: '/movies', icon: 'movies', placeholder: 'Search for movies' },
  'tv-series': { label: 'TV Series', path: '/tv-series', icon: 'tv-series', placeholder: 'Search for TV series' },
  bookmarked: { label: 'Bookmarked', path: '/bookmarked', icon: 'bookmark', placeholder: 'Search for bookmarked shows' },
} as const;

export const BOOKMARK_KEY = 'entertainment-web-app:bookmarks:v1';
export const BOOKMARK_ITEM_PREFIX = 'entertainment-web-app:bookmarks:v2:';
export const bookmarkItemKey = (title: string) => `${BOOKMARK_ITEM_PREFIX}${encodeURIComponent(title)}`;
export const defaultBookmarks = () => new Set(shows.filter((show) => show.isBookmarked).map((show) => show.title));

function readLegacyBookmarks(raw: string | null): Set<string> {
  if (raw === null) return defaultBookmarks();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) return defaultBookmarks();
    const valid = new Set(shows.map((show) => show.title));
    return new Set(parsed.filter((item: string) => valid.has(item)));
  } catch {
    return defaultBookmarks();
  }
}

export function readBookmarks(storage: Pick<Storage, 'getItem'>, fallback = defaultBookmarks()): Set<string> {
  try {
    // Preserve existing saved lists. Individual overrides avoid rewriting unrelated
    // bookmarks when different tabs make changes at the same time.
    const bookmarks = readLegacyBookmarks(storage.getItem(BOOKMARK_KEY));
    for (const { title } of shows) {
      const value = storage.getItem(bookmarkItemKey(title));
      if (value === '1') bookmarks.add(title);
      else if (value === '0') bookmarks.delete(title);
    }
    return bookmarks;
  } catch {
    return fallback;
  }
}

export function toggleBookmark(bookmarks: ReadonlySet<string>, title: string): Set<string> {
  const next = new Set(bookmarks);
  if (next.has(title)) next.delete(title);
  else next.add(title);
  return next;
}

export function filterShows(page: Page, bookmarks: ReadonlySet<string>, query = ''): Show[] {
  const needle = query.trim().toLocaleLowerCase('en');
  return shows.filter((show) => {
    const inScope = page === 'home'
      || (page === 'movies' && show.category === 'Movie')
      || (page === 'tv-series' && show.category === 'TV Series')
      || (page === 'bookmarked' && bookmarks.has(show.title));
    return inScope && show.title.toLocaleLowerCase('en').includes(needle);
  });
}

export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\.\//, '')}`;
}
