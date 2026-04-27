import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { WikiPage } from './pages/WikiPage';
import { QuickSearchPage } from './pages/QuickSearchPage';
import { SearchPage } from './pages/SearchPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { UploadPage } from './pages/UploadPage';
import { EditEntryPage } from './pages/EditEntryPage';
import { DashboardPage } from './pages/DashboardPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="page/:language/:slug" element={<WikiPage />} />
            <Route path="search/advanced" element={<SearchPage />} />
            <Route path="search" element={<QuickSearchPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="sign-up" element={<SignUpPage />} />
            <Route
              path="admin/dashboard"
              element={
                <ProtectedRoute requireContributorAccess>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/upload"
              element={
                <ProtectedRoute requireContributorAccess>
                  <UploadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/edit/:language/:slug"
              element={
                <ProtectedRoute requireContributorAccess>
                  <EditEntryPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
