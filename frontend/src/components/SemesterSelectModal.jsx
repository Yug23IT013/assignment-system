import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import {
  fetchAvailableSemesters,
  selectStudentSemester,
} from '../utils/api.js';

export default function SemesterSelectModal() {
  const { currentUser, updateCurrentUser, showToast } = useContext(AppContext);

  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSemesters() {
      try {
        const data = await fetchAvailableSemesters();
        if (!cancelled) {
          const list = data.semesters || [1, 2, 3, 4, 5, 6, 7, 8];
          setSemesters(list);
          setSelectedSemester('');
          setLoadError('');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load available semesters.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadSemesters();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setLoadError('');
    setReloadKey((count) => count + 1);
  }

  async function handleConfirm(event) {
    event.preventDefault();
    if (!selectedSemester) {
      setSubmitError('Please select a semester to continue.');
      return;
    }

    setIsSaving(true);
    setSubmitError('');
    try {
      const data = await selectStudentSemester(Number(selectedSemester));
      updateCurrentUser(data.user);
      showToast(`Semester set to Semester ${data.user.semester}.`, 'success');
    } catch (err) {
      setSubmitError(err.message || 'Could not save your semester.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="semester-modal-title"
        aria-describedby="semester-modal-description"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z"
              />
            </svg>
          </span>
          <h2
            id="semester-modal-title"
            className="text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            Select your semester
          </h2>
        </div>

        <p
          id="semester-modal-description"
          className="mt-2 text-sm text-slate-600 dark:text-slate-400"
        >
          Welcome, <span className="font-semibold text-slate-900 dark:text-slate-100">{currentUser?.name}</span>!
          Choose your current semester to load your enrolled courses.
        </p>

        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          This can only be selected once. You will not be able to change your
          semester after confirming.
        </div>

        {isLoading && (
          <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading available semesters...
          </p>
        )}

        {!isLoading && loadError && (
          <div className="mt-5 space-y-3 text-center">
            <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
              {loadError}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !loadError && semesters.length === 0 && (
          <p className="mt-5 rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            No semesters are available yet. Please check back once a professor
            publishes a course.
          </p>
        )}

        {!isLoading && !loadError && semesters.length > 0 && (
          <form onSubmit={handleConfirm} className="mt-5 space-y-4">
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {submitError}
              </div>
            )}

            <div>
              <label
                htmlFor="student-semester-select"
                className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Semester
              </label>
              <select
                id="student-semester-select"
                value={selectedSemester}
                onChange={(event) => {
                  setSelectedSemester(event.target.value);
                  if (submitError) setSubmitError('');
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="" disabled>
                  Choose a semester...
                </option>
                {semesters.map((semester) => (
                  <option key={semester} value={String(semester)}>
                    Semester {semester}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={!selectedSemester || isSaving}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {isSaving ? 'Saving semester...' : 'Confirm semester'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
