import { useEffect, useState } from 'react';
import { BOOKMARK_KEY, defaultBookmarks, readBookmarks, toggleBookmark } from './catalog';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => {
    try { return readBookmarks(window.localStorage); }
    catch { return defaultBookmarks(); }
  });

  useEffect(() => {
    try { window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...bookmarks])); }
    catch { /* Keep the app usable when persistent storage is unavailable. */ }
  }, [bookmarks]);

  const toggle = (title: string) => setBookmarks((previous) => toggleBookmark(previous, title));
  return { bookmarks, toggle };
}
