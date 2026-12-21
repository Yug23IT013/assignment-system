import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import { ErrorState, LoadingState } from '../components/StateBanner.jsx';
import { getUsers } from '../utils/storage.js';

export default function LoginPage() {
  const { currentUser, login, darkMode, toggleDarkMode } =
    useContext(AppContext);
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [signingInId, setSigningInId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const loadedUsers = await getUsers();
        if (!cancelled) {
          setUsers(loadedUsers);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load demo accounts.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  useEffect(() => {
    if (currentUser) {
      navigate(
        currentUser.role === 'professor' ? '/professor' : '/student',
        { replace: true }
      );
    }
  }, [currentUser, navigate]);

  async function handlePickUser(user) {
    setSigningInId(user.id);
    setError('');
    try {
      await login(user);
      navigate(user.role === 'professor' ? '/professor' : '/student');
    } catch (err) {
      setError(err.message || 'Could not sign in. Please try again.');
      setSigningInId(null);
    }
  }

  const professors = users.filter((user) => user.role === 'professor');
  const students = users.filter((user) => user.role === 'student');

  return (
    <main className="min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              Demo Login
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Student Assignment Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pick a professor or student profile to continue. Your session stays
              signed in when you refresh.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {darkMode ? (
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0-1.414-1.414M7.05 7.05 5.636 5.636M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"
                />
              </svg>
            )}
          </button>
        </div>

        {isLoading && <LoadingState message="Loading demo accounts..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && (
          <div className="space-y-8">
            <section aria-labelledby="professors-heading">
              <h2
                id="professors-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Professors ({professors.length})
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {professors.map((prof) => (
                  <button
                    key={prof.id}
                    type="button"
                    disabled={signingInId !== null}
                    onClick={() => handlePickUser(prof)}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/30"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {prof.name}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {prof.email}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {signingInId === prof.id ? 'Entering...' : 'Professor'}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section aria-labelledby="students-heading">
              <h2
                id="students-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Students ({students.length})
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {students.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    disabled={signingInId !== null}
                    onClick={() => handlePickUser(student)}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {student.name}
                      </p>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {signingInId === student.id ? 'Entering...' : 'Student'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {student.email}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
