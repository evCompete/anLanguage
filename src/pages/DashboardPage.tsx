import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { useAllUsers } from '../hooks/useAllUsers';
import { useLanguages } from '../hooks/useLanguages';
import { useMyEntries } from '../hooks/useMyEntries';
import { setUserRoleRemote } from '../services/adminUsers';
import { changeAccountEmail, changeAccountPassword } from '../services/account';
import { getAuthErrorMessage } from '../utils/authErrors';
import { getCallableErrorMessage } from '../utils/callableErrors';
import type { UserRole } from '../types';
import type { Entry } from '../types';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';
import { languageSlugForPath } from '../utils/entryLanguagePath';
import { getLanguageDisplayName } from '../utils/searchFilters';
import './dashboard.css';

function formatWhen(value: string | Date | undefined): string {
  if (value === undefined) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function DashboardPage() {
  const { user, role, isAdmin } = useAuthContext();
  const { languages } = useLanguages();
  const { entries, loading, error } = useMyEntries(user?.uid);
  const {
    users: allUsers,
    loading: usersLoading,
    error: usersError,
    refetch: refetchUsers,
  } = useAllUsers(isAdmin);

  const [roleUpdatingId, setRoleUpdatingId] = useState<string | null>(null);
  const [roleChangeError, setRoleChangeError] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [passwordCurrent, setPasswordCurrent] = useState('');
  const [passwordNew, setPasswordNew] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user?.email) return;
    setEmailError(null);
    setEmailSuccess(null);
    setEmailSubmitting(true);
    try {
      await changeAccountEmail(user, newEmail.trim(), emailCurrentPassword);
      setEmailSuccess(
        'Sign-in email updated. If your project requires verification, check your inbox for a confirmation link.'
      );
      setNewEmail('');
      setEmailCurrentPassword('');
    } catch (err) {
      setEmailError(getAuthErrorMessage(err, 'Could not update email.'));
    } finally {
      setEmailSubmitting(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setPasswordError(null);
    setPasswordSuccess(null);
    if (passwordNew !== passwordConfirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (passwordNew.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    setPasswordSubmitting(true);
    try {
      await changeAccountPassword(user, passwordNew, passwordCurrent);
      setPasswordSuccess('Password updated. Use it next time you sign in.');
      setPasswordCurrent('');
      setPasswordNew('');
      setPasswordConfirm('');
    } catch (err) {
      setPasswordError(getAuthErrorMessage(err, 'Could not update password.'));
    } finally {
      setPasswordSubmitting(false);
    }
  }

  async function handleUserRoleChange(targetUid: string, currentRole: UserRole, nextRole: UserRole) {
    if (nextRole === currentRole) return;
    if (
      user?.uid === targetUid &&
      currentRole === 'admin' &&
      nextRole !== 'admin' &&
      !window.confirm(
        'You will lose admin access for this account until another admin restores it. Continue?'
      )
    ) {
      return;
    }
    setRoleChangeError(null);
    setRoleUpdatingId(targetUid);
    try {
      await setUserRoleRemote(targetUid, nextRole);
      refetchUsers();
    } catch (err) {
      setRoleChangeError(getCallableErrorMessage(err, 'Could not update role.'));
    } finally {
      setRoleUpdatingId(null);
    }
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="dashboard-intro">
        Your role: <strong>{role ?? '—'}</strong>. Manage sign-in details and entries you created.
        {isAdmin && ' As an admin, you can review all registered users below.'}
      </p>

      {isAdmin && (
        <section className="dashboard-panel" aria-labelledby="dash-users-heading">
          <h2 id="dash-users-heading">All users</h2>
          <p className="dashboard-hint">
            Firestore profiles (email and role from signup / admin tools). User IDs match Firebase Authentication.
            Change a user&apos;s role with the menu below; updates use the Cloud Function <code>setUserRole</code>.
          </p>
          {usersLoading && <p className="dashboard-muted">Loading users…</p>}
          {usersError && <p className="dashboard-error">{usersError.message}</p>}
          {roleChangeError && <p className="dashboard-error">{roleChangeError}</p>}
          {!usersLoading && !usersError && allUsers.length === 0 && (
            <p className="dashboard-muted">No user documents found.</p>
          )}
          {!usersLoading && allUsers.length > 0 && (
            <div className="dashboard-table-wrap">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">User ID</th>
                    <th scope="col">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((u) => (
                    <tr
                      key={u.id}
                      className={user?.uid === u.id ? 'dashboard-row-self' : undefined}
                    >
                      <td>{u.email ?? '—'}</td>
                      <td>
                        <select
                          className="dashboard-role-select"
                          aria-label={`Role for ${u.email ?? u.id}`}
                          value={u.role}
                          disabled={roleUpdatingId !== null}
                          onChange={(e) => {
                            const nextRole = e.target.value as UserRole;
                            void handleUserRoleChange(u.id, u.role, nextRole);
                          }}
                        >
                          <option value="viewer">Viewer</option>
                          <option value="contributor">Contributor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <code className="dashboard-uid">{u.id}</code>
                      </td>
                      <td>{formatWhen(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="dashboard-panel" aria-labelledby="dash-account-heading">
        <h2 id="dash-account-heading">Account & sign-in</h2>
        <p className="dashboard-hint">
          Sign-in email and password are stored in Firebase Authentication. Updating your email here changes how you
          sign in; your public entries are unchanged.
        </p>

        <div className="dashboard-current-email">
          <span className="dashboard-label">Current sign-in email</span>
          <span className="dashboard-value">{user?.email ?? '—'}</span>
        </div>

        <form className="dashboard-form" onSubmit={handleEmailSubmit}>
          <h3 className="dashboard-subheading">Change sign-in email</h3>
          <label htmlFor="dash-new-email">New email</label>
          <input
            id="dash-new-email"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={emailSubmitting}
          />
          <label htmlFor="dash-email-password">Current password (required)</label>
          <input
            id="dash-email-password"
            type="password"
            value={emailCurrentPassword}
            onChange={(e) => setEmailCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
            disabled={emailSubmitting}
          />
          {emailError && <p className="dashboard-error">{emailError}</p>}
          {emailSuccess && <p className="dashboard-success">{emailSuccess}</p>}
          <button type="submit" className="dashboard-primary" disabled={emailSubmitting}>
            {emailSubmitting ? 'Updating…' : 'Update email'}
          </button>
        </form>

        <form className="dashboard-form" onSubmit={handlePasswordSubmit}>
          <h3 className="dashboard-subheading">Change password</h3>
          <label htmlFor="dash-cur-pw">Current password</label>
          <input
            id="dash-cur-pw"
            type="password"
            value={passwordCurrent}
            onChange={(e) => setPasswordCurrent(e.target.value)}
            autoComplete="current-password"
            required
            disabled={passwordSubmitting}
          />
          <label htmlFor="dash-new-pw">New password</label>
          <input
            id="dash-new-pw"
            type="password"
            value={passwordNew}
            onChange={(e) => setPasswordNew(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            disabled={passwordSubmitting}
          />
          <label htmlFor="dash-confirm-pw">Confirm new password</label>
          <input
            id="dash-confirm-pw"
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            disabled={passwordSubmitting}
          />
          {passwordError && <p className="dashboard-error">{passwordError}</p>}
          {passwordSuccess && <p className="dashboard-success">{passwordSuccess}</p>}
          <button type="submit" className="dashboard-primary" disabled={passwordSubmitting}>
            {passwordSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>

      <section className="dashboard-panel" aria-labelledby="dash-uploads-heading">
        <h2 id="dash-uploads-heading">Your uploads</h2>
        <p className="dashboard-hint">Entries where you are the creator ({entries.length} total).</p>

        {loading && <p className="dashboard-muted">Loading…</p>}
        {error && <p className="dashboard-error">{error.message}</p>}

        {!loading && !error && entries.length === 0 && (
          <p className="dashboard-muted">No entries yet. Use Upload to add one.</p>
        )}

        {!loading && entries.length > 0 && (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Type</th>
                  <th scope="col">Language</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry: Entry) => {
                  const pathLang = languageSlugForPath(entry.language);
                  const lang = (entry.language ?? '').trim();
                  return (
                    <tr key={entry.id}>
                      <td>
                        <Link to={`/page/${pathLang}/${entry.slug}`} className="dashboard-link">
                          {entry.title}
                        </Link>
                      </td>
                      <td>{ENTRY_TYPE_LABELS[entry.type]}</td>
                      <td>{getLanguageDisplayName(lang, languages)}</td>
                      <td>{formatWhen(entry.updatedAt)}</td>
                      <td>
                        <Link
                          to={`/admin/edit/${pathLang}/${entry.slug}`}
                          className="dashboard-link-secondary"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
