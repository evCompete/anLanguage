import { Link, Outlet } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import './Layout.css';

export function Layout() {
  const { user, signOut, canUploadEntry } = useAuthContext();

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          anLanguage
        </Link>
        <nav className="layout-nav">
          <Link to="/">Home</Link>
          <Link to="/search">Search</Link>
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
