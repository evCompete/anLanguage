import { Link, Outlet } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';

export function Layout() {
  const { user, signOut, isContributor } = useAuthContext();

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          anLanguage
        </Link>
        <nav className="layout-nav">
          <Link to="/">Home</Link>
          <Link to="/search">Search</Link>
          {isContributor && (
            <Link to="/admin/upload">Upload</Link>
          )}
          {user ? (
            <button type="button" onClick={() => signOut()} className="layout-signout">
              Sign out
            </button>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}
