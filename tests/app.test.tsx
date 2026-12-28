import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import axe from 'axe-core';
import App, { AppRouter } from '../src/App';
import { BOOKMARK_KEY, bookmarkItemKey, readBookmarks } from '../src/features/catalog';

const mount = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const click = (name: string) => fireEvent.click(screen.getByRole('link', { name, exact: true }));
const search = (value: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value } });

describe('entertainment app', () => {
  it('shows the developer attribution in the footer', () => {
    mount();
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Coded by Yehuda Hason');
    expect(within(footer).getByRole('link', { name: 'Yehuda Hason' })).toHaveAttribute('href', 'https://github.com/yehudahason');
  });
  it('renders trending and recommended shows on the home page', () => {
    mount();
    expect(screen.getByRole('heading', { name: 'Home', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Trending', level: 2 })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Recommended for you', level: 2 })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(29);
    expect(within(screen.getByRole('region', { name: /scroll horizontally/i })).getAllByRole('article')).toHaveLength(5);
    expect(screen.getAllByRole('article')).toHaveLength(29);
    expect(screen.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  });
  it('navigates across the four catalog pages and exposes the active page', () => {
    mount();
    click('Movies');
    expect(screen.getByRole('heading', { name: 'Movies' })).toBeVisible();
    expect(screen.getAllByRole('article')).toHaveLength(15);
    expect(screen.getByRole('searchbox')).toHaveAccessibleName('Search for movies');
    click('TV Series');
    expect(screen.getAllByRole('article')).toHaveLength(14);
    click('Bookmarked');
    expect(screen.getByRole('heading', { name: 'Bookmarked', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bookmarked Movies', level: 2 })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Bookmarked TV Series', level: 2 })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(10);
    expect(screen.getAllByRole('article')).toHaveLength(10);
  });
  it('searches by scope and replaces normal sections with results', () => {
    mount();
    search('Earth');
    expect(screen.getByRole('heading', { name: 'Found 2 results for ‘Earth’' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Trending' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    search('no matching title');
    expect(screen.getByText('No matching shows. Try another search.')).toBeVisible();
    search('');
    expect(screen.getByRole('heading', { name: 'Trending' })).toBeVisible();
    click('Bookmarked');
    search('earth');
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
  it('toggles bookmarks everywhere and restores them after remount', () => {
    const app = mount();
    const button = screen.getByRole('button', { name: 'Bookmark Beyond Earth' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(readBookmarks(localStorage).has('Beyond Earth')).toBe(true);
    click('Bookmarked');
    expect(screen.getAllByRole('article')).toHaveLength(11);
    app.unmount();
    mount('/bookmarked');
    const saved = screen.getByRole('button', { name: 'Bookmark Beyond Earth' });
    saved.focus();
    fireEvent.click(saved);
    expect(screen.queryByRole('button', { name: 'Bookmark Beyond Earth' })).not.toBeInTheDocument();
    expect(document.activeElement).not.toBe(document.body);
  });
  it('handles an empty bookmarked catalog', () => {
    localStorage.setItem(BOOKMARK_KEY, '[]');
    mount('/bookmarked');
    expect(screen.getAllByText('No bookmarked shows yet.')).toHaveLength(2);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
  it('opens the show preview and returns focus on close', () => {
    mount();
    const play = screen.getByRole('button', { name: 'Play Beyond Earth (preview)' });
    play.focus();
    fireEvent.click(play);
    const dialog = screen.getByRole('dialog', { name: 'Beyond Earth' });
    expect(within(dialog).getByText(/No video is supplied/)).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close preview' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(play).toHaveFocus();
  });
  it('keeps navigation active on a GitHub Pages trailing-slash URL', () => {
    mount('/movies/');
    expect(screen.getByRole('link', { name: 'Movies', exact: true })).toHaveAttribute('aria-current', 'page');
  });
  it('restores search from a direct URL', () => {
    mount('/movies?q=Earth');
    expect(screen.getByRole('searchbox')).toHaveValue('Earth');
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
  it.each(['/', '/bookmarked', '/movies', '/tv-series'])('keeps one page-level heading in normal and search views on %s', (path) => {
    mount(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    search('Earth');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { name: /^Found /, level: 1 })).toBeInTheDocument();
    for (const card of screen.queryAllByRole('article')) expect(within(card).getByRole('heading', { level: 2 })).toBeInTheDocument();
    search('');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
  it('preserves the caret when correcting a query using the production router', () => {
    const originalUrl = window.location.href;
    window.history.replaceState(null, '', `${import.meta.env.BASE_URL}?q=beynd`);
    const app = render(<AppRouter />);
    try {
      const input = screen.getByRole('searchbox') as HTMLInputElement;
      input.focus();
      input.setSelectionRange(3, 3);
      // Simulate the browser inserting a character without moving the caret to the end.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'beyond');
      input.setSelectionRange(4, 4);
      fireEvent.input(input, { inputType: 'insertText', data: 'o' });
      expect(input).toHaveValue('beyond');
      expect(input.selectionStart).toBe(4);
      expect(input.selectionEnd).toBe(4);
      expect(new URLSearchParams(window.location.search).get('q')).toBe('beyond');
    } finally {
      app.unmount();
      window.history.replaceState(null, '', originalUrl);
    }
  });
  it('keeps focus in the bookmarked list when another tab removes the focused card', () => {
    mount('/bookmarked');
    const buttons = screen.getAllByRole('button', { name: /^Bookmark / });
    const title = buttons[0].getAttribute('aria-label')!.replace(/^Bookmark /, '');
    buttons[0].focus();
    act(() => {
      const key = bookmarkItemKey(title);
      localStorage.setItem(key, '0');
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: '0', storageArea: localStorage }));
    });
    expect(buttons[0]).not.toBeInTheDocument();
    expect(buttons[1]).toHaveFocus();
  });
  it('validates optional sign-up fields and does not claim to authenticate', () => {
    mount('/sign-up');
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.getAllByText("Can't be empty")).toHaveLength(3);
    expect(screen.getByLabelText('Email address')).toHaveFocus();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'a@example.com' } });
    fireEvent.change(screen.getByLabelText('Password', { exact: true }), { target: { value: 'password' } });
    fireEvent.change(screen.getByLabelText('Repeat Password'), { target: { value: 'password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.getByRole('status')).toHaveTextContent('No account was created or authenticated.');
    expect(screen.getByLabelText('Password', { exact: true })).toHaveValue('');
  });
  it.each(['/', '/movies', '/tv-series', '/bookmarked', '/login', '/sign-up'])('has no detectable structural axe violations on %s', async (path) => {
    const { container } = mount(path);
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
});
