import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

const DEMO_ACCOUNTS = [
  {
    label: 'Dr. Priya Sharma',
    role: 'Professor',
    email: 'priya.sharma@university.edu',
    password: 'prof123',
    note: 'Teaches CS301 & CS305',
  },
  {
    label: 'Aarav Patel',
    role: 'Student',
    email: 'aarav.patel@university.edu',
    password: 'student123',
    note: 'Group leader (Team Alpha)',
  },
  {
    label: 'Diya Nair',
    role: 'Student',
    email: 'diya.nair@university.edu',
    password: 'student123',
    note: 'Group member & CS302 leader',
  },
  {
    label: 'Rohan Kulkarni',
    role: 'Student',
    email: 'rohan.kulkarni@university.edu',
    password: 'student123',
    note: 'No group in CS301 yet',
  },
];

export default function LoginPage() {
  const { currentUser, login, darkMode, toggleDarkMode, showToast } =
    useContext(AppContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      navigate(
        currentUser.role === 'professor' ? '/professor' : '/student',
        { replace: true }
      );
    }
  }, [currentUser, navigate]);

  function validate() {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'professor' ? '/professor' : '/student');
    } catch (error) {
      setFormError(error.message || 'Could not log in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFillDemo(account) {
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setFormError('');
  }

  return (
    <main className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm"
            >
              SA
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Assignment Hub
            </span>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Sign in to your account
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Access your courses, deadlines, and group acknowledgements.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@university.edu"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {fieldErrors.email && (
                  <p
                    role="alert"
                    className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {fieldErrors.password && (
                  <p
                    role="alert"
                    className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Create one
              </Link>
            </p>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white/80 p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Quick-Fill Demo Accounts
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click any seeded account below to populate the login form.
            </p>

            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => handleFillDemo(account)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {account.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        account.role === 'Professor'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {account.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {account.note}
                  </p>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
