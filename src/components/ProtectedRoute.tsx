import { Navigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** When true, only users with admin or contributor role may access (viewers are sent home). */
  requireContributorAccess?: boolean;
}

export function ProtectedRoute({ children, requireContributorAccess = false }: ProtectedRouteProps) {
  const { user, loading, profileReady, canUploadEntry } = useAuthContext();
  const location = useLocation();

  if (loading) {
    return (
      <div className="protected-route-loading" role="status" aria-label="Loading">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!profileReady) {
    return (
      <div className="protected-route-loading" role="status" aria-label="Loading profile">
        <p>Loading...</p>
      </div>
    );
  }

  if (requireContributorAccess && !canUploadEntry) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
