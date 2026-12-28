import { useCallback, useEffect, useRef, useState } from 'react';
import { BOOKMARK_ITEM_PREFIX, BOOKMARK_KEY, bookmarkItemKey, defaultBookmarks, readBookmarks, toggleBookmark } from './catalog';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => {
    try { return readBookmarks(window.localStorage); }
    catch { return defaultBookmarks(); }
  });

  const current = useRef(bookmarks);
  // Retain edits in memory if storage is blocked or its quota is exceeded.
  const unsaved = useRef(new Map<string, boolean>());
  const sync = useCallback((fallback = current.current) => {
    let saved = fallback;
    try { saved = readBookmarks(window.localStorage, fallback); }
    catch { /* Accessing localStorage itself can throw. */ }
    const next = new Set(saved);
    for (const [title, bookmarked] of unsaved.current) {
      if (bookmarked) next.add(title); else next.delete(title);
    }
    current.current = next;
    setBookmarks(next);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      try {
        if (event.storageArea !== window.localStorage) return;
      } catch { return; }
      if (event.key === null || event.key === BOOKMARK_KEY || event.key.startsWith(BOOKMARK_ITEM_PREFIX)) sync();
    };
    window.addEventListener('storage', onStorage);
    // Catch changes between initialization and registering the listener.
    sync();
    return () => window.removeEventListener('storage', onStorage);
  }, [sync]);

  const toggle = (title: string) => {
    const next = toggleBookmark(current.current, title);
    const bookmarked = next.has(title);
    try {
      window.localStorage.setItem(bookmarkItemKey(title), bookmarked ? '1' : '0');
      unsaved.current.delete(title);
    } catch {
      unsaved.current.set(title, bookmarked);
    }
    sync(next);
  };
  return { bookmarks, toggle };
}
