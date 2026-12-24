import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  isValidHttpUrl,
  toDateTimeLocalValue,
} from '../utils/assignmentHelpers.js';

export default function AssignmentForm({
  initialValues,
  submitLabel,
  cancelTo = '/professor',
  isSaving,
  serverError,
  onSubmit,
}) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(
    initialValues?.description || ''
  );
  const [deadline, setDeadline] = useState(
    toDateTimeLocalValue(initialValues?.deadline)
  );
  const [oneDriveLink, setOneDriveLink] = useState(
    initialValues?.oneDriveLink || ''
  );
  const [submissionType, setSubmissionType] = useState(
    initialValues?.submissionType || 'individual'
  );
  const [errors, setErrors] = useState({});

  function validate() {
    const nextErrors = {};

    if (title.trim().length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (title.trim().length > 120) {
      nextErrors.title = 'Title must be 120 characters or fewer.';
    }
    if (description.trim().length < 5) {
      nextErrors.description = 'Description must be at least 5 characters.';
    } else if (description.trim().length > 2000) {
      nextErrors.description = 'Description must be 2000 characters or fewer.';
    }
    if (!deadline || Number.isNaN(new Date(deadline).getTime())) {
      nextErrors.deadline = 'Please choose a valid deadline date and time.';
    }
    if (!oneDriveLink.trim()) {
      nextErrors.oneDriveLink = 'Please enter a OneDrive link.';
    } else if (!isValidHttpUrl(oneDriveLink)) {
      nextErrors.oneDriveLink =
        'Link must start with https:// or http:// (for example https://onedrive.live.com/...).';
    }
    if (!['individual', 'group'].includes(submissionType)) {
      nextErrors.submissionType = 'Please choose Individual or Group.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    // Convert local datetime-local input to a proper ISO timestamp for MongoDB
    const isoDeadline = new Date(deadline).toISOString();

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      deadline: isoDeadline,
      oneDriveLink: oneDriveLink.trim(),
      submissionType,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="assignment-title"
          className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Title
        </label>
        <input
          id="assignment-title"
          type="text"
          maxLength={120}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
          placeholder="e.g. Mini Capstone: Component Library"
          aria-invalid={Boolean(errors.title)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.title && (
          <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="assignment-description"
          className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Description
        </label>
        <textarea
          id="assignment-description"
          rows={4}
          maxLength={2000}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            if (errors.description) {
              setErrors((prev) => ({ ...prev, description: '' }));
            }
          }}
          placeholder="Describe what students or groups need to complete and upload to OneDrive..."
          aria-invalid={Boolean(errors.description)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.description && (
          <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
            {errors.description}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="assignment-deadline"
            className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Deadline (date &amp; time)
          </label>
          <input
            id="assignment-deadline"
            type="datetime-local"
            value={deadline}
            onChange={(event) => {
              setDeadline(event.target.value);
              if (errors.deadline) {
                setErrors((prev) => ({ ...prev, deadline: '' }));
              }
            }}
            aria-invalid={Boolean(errors.deadline)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.deadline && (
            <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.deadline}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="assignment-onedrive-link"
            className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            OneDrive link
          </label>
          <input
            id="assignment-onedrive-link"
            type="url"
            value={oneDriveLink}
            onChange={(event) => {
              setOneDriveLink(event.target.value);
              if (errors.oneDriveLink) {
                setErrors((prev) => ({ ...prev, oneDriveLink: '' }));
              }
            }}
            placeholder="https://onedrive.live.com/..."
            aria-invalid={Boolean(errors.oneDriveLink)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.oneDriveLink && (
            <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.oneDriveLink}
            </p>
          )}
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">
          Submission type
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              value: 'individual',
              title: 'Individual',
              desc: 'Every enrolled student acknowledges for themselves.',
            },
            {
              value: 'group',
              title: 'Group',
              desc: 'Only each group leader acknowledges on behalf of the group.',
            },
          ].map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer rounded-xl border p-3.5 transition ${
                submissionType === option.value
                  ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            >
              <input
                type="radio"
                name="submissionType"
                value={option.value}
                checked={submissionType === option.value}
                onChange={() => setSubmissionType(option.value)}
                className="sr-only"
              />
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                {option.title}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {option.desc}
              </span>
            </label>
          ))}
        </div>

        {errors.submissionType && (
          <p role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-400">
            {errors.submissionType}
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Link
          to={cancelTo}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
