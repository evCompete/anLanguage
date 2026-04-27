import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import './Layout.css';

export function Layout() {
  const { user, signOut, canUploadEntry } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [navQuery, setNavQuery] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      if (location.pathname === '/search') {
        setNavQuery(searchParams.get('q') ?? '');
      } else if (location.pathname === '/search/advanced') {
        const q = searchParams.get('q');
        if (q !== null) {
          setNavQuery(q);
        }
      }
    });
  }, [location.pathname, searchParams]);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = navQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  }

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          anLanguage
        </Link>
        <nav className="layout-nav">
          <form className="layout-nav-search" onSubmit={handleSearchSubmit} role="search">
            <label htmlFor="layout-nav-search-input" className="visually-hidden">
              Search entries
            </label>
            <input
              id="layout-nav-search-input"
              type="search"
              className="layout-nav-search-input"
              placeholder="Search…"
              autoComplete="off"
              value={navQuery}
              onChange={(e) => setNavQuery(e.target.value)}
            />
          </form>
          {canUploadEntry && (
            <>
              <Link to="/admin/dashboard">Dashboard</Link>
              <Link to="/admin/upload">Upload</Link>
            </>
          )}
          {user && (
            <button type="button" onClick={() => signOut()} className="layout-signout">
              Sign out
            </button>
          )}
        </nav>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}
