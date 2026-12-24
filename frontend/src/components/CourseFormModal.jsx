import { useEffect, useState } from 'react';

const COLOR_OPTIONS = [
  { value: 'indigo', label: 'Indigo', swatch: 'bg-indigo-600' },
  { value: 'emerald', label: 'Emerald', swatch: 'bg-emerald-600' },
  { value: 'amber', label: 'Amber', swatch: 'bg-amber-500' },
  { value: 'sky', label: 'Sky', swatch: 'bg-sky-600' },
  { value: 'rose', label: 'Rose', swatch: 'bg-rose-600' },
  { value: 'violet', label: 'Violet', swatch: 'bg-violet-600' },
];

export default function CourseFormModal({
  isOpen,
  isSaving,
  serverError,
  onSubmit,
  onClose,
}) {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [semester, setSemester] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('indigo');
  const [enrollExistingStudents, setEnrollExistingStudents] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSaving) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  function validate() {
    const nextErrors = {};
    if (!code.trim()) {
      nextErrors.code = 'Course code is required.';
    } else if (code.trim().length > 20) {
      nextErrors.code = 'Course code must be 20 characters or fewer.';
    }
    if (title.trim().length < 2) {
      nextErrors.title = 'Course title must be at least 2 characters.';
    } else if (title.trim().length > 100) {
      nextErrors.title = 'Course title must be 100 characters or fewer.';
    }
    if (!semester) {
      nextErrors.semester = 'Please choose a semester (1–8).';
    } else {
      const parsed = Number(semester);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 8) {
        nextErrors.semester = 'Semester must be between 1 and 8.';
      }
    }
    if (description.trim().length > 400) {
      nextErrors.description = 'Description must be 400 characters or fewer.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const succeeded = await onSubmit({
      code: code.trim().toUpperCase(),
      title: title.trim(),
      semester: Number(semester),
      description: description.trim(),
      accentColor,
      isDefault: true,
      enrollExistingStudents,
    });

    if (succeeded) {
      setCode('');
      setTitle('');
      setSemester('');
      setDescription('');
      setAccentColor('indigo');
      setErrors({});
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="course-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Create new course
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Add a course for this semester to post assignments and track groups.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {serverError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="course-code"
                className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Course code
              </label>
              <input
                id="course-code"
                type="text"
                maxLength={20}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  if (errors.code) setErrors((prev) => ({ ...prev, code: '' }));
                }}
                placeholder="e.g. CS401"
                aria-invalid={Boolean(errors.code)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {errors.code && (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.code}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-semester"
                className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Semester
              </label>
              <select
                id="course-semester"
                value={semester}
                onChange={(event) => {
                  setSemester(event.target.value);
                  if (errors.semester) {
                    setErrors((prev) => ({ ...prev, semester: '' }));
                  }
                }}
                aria-invalid={Boolean(errors.semester)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Select semester...</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <option key={num} value={String(num)}>
                    Semester {num}
                  </option>
                ))}
              </select>
              {errors.semester && (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.semester}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="course-title"
              className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Course title
            </label>
            <input
              id="course-title"
              type="text"
              maxLength={100}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g. Cloud Computing & DevOps"
              aria-invalid={Boolean(errors.title)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="course-description"
              className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Description (optional)
            </label>
            <textarea
              id="course-description"
              rows={2}
              maxLength={400}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: '' }));
                }
              }}
              placeholder="Brief overview of what students will learn..."
              aria-invalid={Boolean(errors.description)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              {errors.description ? (
                <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-[11px] text-slate-400">
                {description.length}/400
              </span>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">
              Card color
            </legend>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setAccentColor(color.value)}
                  aria-label={color.label}
                  aria-pressed={accentColor === color.value}
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${color.swatch} transition ${
                    accentColor === color.value
                      ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={enrollExistingStudents}
              onChange={(event) => setEnrollExistingStudents(event.target.checked)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
            <span>Automatically enroll all current students</span>
          </label>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {isSaving ? 'Creating...' : 'Create course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
