import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filterShows, pages, type Page, type Show } from '../features/catalog';
import { SearchBar } from './SearchBar';
import { ShowCard } from './ShowCard';
import { ShowDialog } from './ShowDialog';

interface CatalogProps { page: Page; bookmarks: ReadonlySet<string>; onBookmark: (title: string) => void }

export function CatalogPage({ page, bookmarks, onBookmark }: CatalogProps) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [preview, setPreview] = useState<Show | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const returnFocus = useRef<HTMLElement | null>(null);
  const catalog = filterShows(page, bookmarks, query);
  const isSearching = query.trim().length > 0;
  const toggle = (title: string) => {
    const wasBookmarked = bookmarks.has(title);
    // A removed item disappears from the bookmarked page; keep focus in the list.
    if (page === 'bookmarked' && wasBookmarked && document.activeElement instanceof HTMLElement) {
      const card = document.activeElement.closest('article');
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.bookmark-button'));
      const index = buttons.findIndex((button) => card?.contains(button));
      if (index !== -1) (buttons[index + 1] ?? buttons[index - 1] ?? document.getElementById('show-search'))?.focus();
    }
    onBookmark(title);
    setAnnouncement(`${title} ${wasBookmarked ? 'removed from' : 'added to'} bookmarks.`);
  };
  const showPreview = (show: Show) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPreview(show);
  };
  const card = (show: Show, trending = false, headingLevel: 2 | 3 = 3) => <ShowCard key={show.title} show={show} trending={trending} headingLevel={headingLevel} bookmarked={bookmarks.has(show.title)} onBookmark={toggle} onPlay={showPreview} />;
  const grid = (title: string, items: Show[], primary = false) => (
    <section className="catalog-section" aria-label={title}>
      {primary ? <h1 className="section-title">{title}</h1> : <h2 className="section-title">{title}</h2>}
      {items.length ? <div className="show-grid grid">{items.map((show) => card(show, false, primary ? 2 : 3))}</div> : <p className="empty-state">{isSearching ? 'No matching shows. Try another search.' : 'No bookmarked shows yet.'}</p>}
    </section>
  );
  return (
    <>
      <SearchBar value={query} placeholder={pages[page].placeholder} onChange={(value) => {
        const next = new URLSearchParams(params);
        if (value) next.set('q', value); else next.delete('q');
        setParams(next, { replace: true, preventScrollReset: true });
      }} />
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      <div className="catalog-content flex flex-col">
        {isSearching ? (
          <>
            <p className="sr-only" role="status" aria-live="polite">{catalog.length} {catalog.length === 1 ? 'result' : 'results'} found.</p>
            {grid(`Found ${catalog.length} ${catalog.length === 1 ? 'result' : 'results'} for ‘${query.trim()}’`, catalog, true)}
          </>
        ) : page === 'home' ? (
          <>
            <section className="trending-section" aria-labelledby="trending-heading">
              <h1 id="trending-heading" className="section-title">Trending</h1>
              <div className="trending-track flex" role="region" aria-label="Trending shows, scroll horizontally to see more" tabIndex={0} onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                  event.preventDefault();
                  event.currentTarget.scrollBy({ left: event.key === 'ArrowRight' ? 256 : -256, behavior: 'instant' });
                }
              }}>{catalog.filter((show) => show.isTrending).map((show) => card(show, true, 2))}</div>
            </section>
            {grid('Recommended for you', catalog.filter((show) => !show.isTrending))}
          </>
        ) : page === 'bookmarked' ? (
          <>
            {grid('Bookmarked Movies', catalog.filter((show) => show.category === 'Movie'), true)}
            {grid('Bookmarked TV Series', catalog.filter((show) => show.category === 'TV Series'))}
          </>
        ) : grid(pages[page].label, catalog, true)}
      </div>
      {preview && <ShowDialog show={preview} onClose={() => {
        setPreview(null);
        returnFocus.current?.focus();
      }} />}
    </>
  );
}
