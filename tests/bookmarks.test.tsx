import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BOOKMARK_KEY, bookmarkItemKey, defaultBookmarks, readBookmarks } from '../src/features/catalog';
import { useBookmarks } from '../src/features/useBookmarks';

const first = 'Beyond Earth';
const second = 'Bottom Gear';
const dispatchStorage = (key: string | null, storageArea = localStorage) => {
  window.dispatchEvent(new StorageEvent('storage', { key, storageArea }));
};

describe('bookmark persistence across tabs', () => {
  it('preserves independent changes even before another tab receives a storage event', () => {
    // Two separate hook instances represent tabs with independent in-memory state.
    const a = renderHook(useBookmarks);
    const b = renderHook(useBookmarks);
    act(() => a.result.current.toggle(first));
    expect(b.result.current.bookmarks.has(first)).toBe(false);
    act(() => b.result.current.toggle(second));
    const saved = readBookmarks(localStorage);
    expect(saved.has(first)).toBe(true);
    expect(saved.has(second)).toBe(true);
    act(() => dispatchStorage(bookmarkItemKey(second)));
    expect(a.result.current.bookmarks).toEqual(saved);
    expect(b.result.current.bookmarks).toEqual(saved);
  });

  it('synchronizes additions, removals, and storage clearing without writing back', () => {
    const { result } = renderHook(useBookmarks);
    localStorage.setItem(bookmarkItemKey(first), '1');
    const write = vi.spyOn(Storage.prototype, 'setItem');
    act(() => dispatchStorage(bookmarkItemKey(first)));
    expect(result.current.bookmarks.has(first)).toBe(true);
    expect(write).not.toHaveBeenCalled();
    localStorage.setItem(bookmarkItemKey(first), '0');
    write.mockClear();
    act(() => dispatchStorage(bookmarkItemKey(first)));
    expect(result.current.bookmarks.has(first)).toBe(false);
    expect(write).not.toHaveBeenCalled();
    localStorage.clear();
    act(() => dispatchStorage(null));
    expect(result.current.bookmarks).toEqual(defaultBookmarks());
    expect(write).not.toHaveBeenCalled();
  });

  it('preserves legacy bookmarks and explicitly empty lists across remounts', () => {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify([]));
    const a = renderHook(useBookmarks);
    expect(a.result.current.bookmarks.size).toBe(0);
    act(() => a.result.current.toggle(first));
    a.unmount();
    const b = renderHook(useBookmarks);
    expect(b.result.current.bookmarks).toEqual(new Set([first]));
    act(() => b.result.current.toggle(first));
    b.unmount();
    expect(renderHook(useBookmarks).result.current.bookmarks.size).toBe(0);
  });

  it('keeps edits usable in memory when writes fail', () => {
    const { result } = renderHook(useBookmarks);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded'); });
    act(() => result.current.toggle(first));
    act(() => result.current.toggle(second));
    expect(result.current.bookmarks.has(first)).toBe(true);
    expect(result.current.bookmarks.has(second)).toBe(true);
    act(() => result.current.toggle(first));
    expect(result.current.bookmarks.has(first)).toBe(false);
    expect(result.current.bookmarks.has(second)).toBe(true);
  });

  it('ignores unrelated keys and session storage events', () => {
    const { result } = renderHook(useBookmarks);
    localStorage.setItem(bookmarkItemKey(first), '1');
    act(() => dispatchStorage('unrelated'));
    act(() => dispatchStorage(bookmarkItemKey(first), sessionStorage));
    expect(result.current.bookmarks.has(first)).toBe(false);
    act(() => dispatchStorage(bookmarkItemKey(first)));
    expect(result.current.bookmarks.has(first)).toBe(true);
  });
});
