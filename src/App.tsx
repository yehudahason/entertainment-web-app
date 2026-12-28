import { useEffect, useRef } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthPage } from './components/AuthPage';
import { CatalogPage } from './components/CatalogPage';
import { Navigation } from './components/Navigation';
import { pages } from './features/catalog';
import { useBookmarks } from './features/useBookmarks';
import type { Page } from './features/catalog';

export function AppRouter() {
  // The URL controls the search input, so navigation updates must be synchronous
  // to preserve the caret when editing text in the middle of the query.
  return <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}><App /></BrowserRouter>;
}

function CatalogLayout({ page, bookmarks, toggle }: { page: Page; bookmarks: ReadonlySet<string>; toggle: (title: string) => void }) {
  return <>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Navigation />
    <main id="main-content" className="app-main min-w-0" tabIndex={-1}>
      <CatalogPage key={page} page={page} bookmarks={bookmarks} onBookmark={toggle} />
    </main>
  </>;
}

export default function App() {
  const { bookmarks, toggle } = useBookmarks();
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    const page = Object.values(pages).find((entry) => entry.path === pathname.replace(/\/$/, '') || (entry.path === '/' && pathname === '/'));
    document.title = `${page?.label ?? (pathname.startsWith('/login') ? 'Login' : pathname.startsWith('/sign-up') ? 'Sign Up' : 'Entertainment')} | Entertainment web app`;
    if (previousPath.current !== pathname) {
      window.scrollTo(0, 0);
      document.getElementById('main-content')?.focus({ preventScroll: true });
      previousPath.current = pathname;
    }
  }, [pathname]);
  return <>
  <Routes>
    {(Object.keys(pages) as Page[]).map((page) => <Route key={page} path={pages[page].path} element={<CatalogLayout page={page} bookmarks={bookmarks} toggle={toggle} />} />)}
    <Route path="/login" element={<AuthPage key="login" signup={false} />} />
    <Route path="/sign-up" element={<AuthPage key="signup" signup />} />
    <Route path="/bookmarked-shows" element={<Navigate to="/bookmarked" replace />} />
    <Route path="*" element={<main className="not-found flex flex-col gap-4 p-8" id="main-content" tabIndex={-1}><h1 className="section-title">Page not found</h1><Link className="underline" to="/">Return to home</Link></main>} />
  </Routes>
  <footer className="site-credit">
    Coded by <a href="https://github.com/yehudahason">Yehuda Hason</a>
  </footer>
  </>;
}
