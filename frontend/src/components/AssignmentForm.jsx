import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isValidHttpUrl } from '../utils/assignmentHelpers.js';

export default function AssignmentForm({
  students,
  initialValues,
  submitLabel,
  isSaving,
  serverError,
  onSubmit,
}) {
  const allStudentIds = students.map((student) => student.id);
  const initialAssigned = initialValues?.assignedTo || allStudentIds;
  const startsWithAll =
    allStudentIds.length > 0 && initialAssigned.length === allStudentIds.length;

  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(
    initialValues?.description || ''
  );
  const [dueDate, setDueDate] = useState(initialValues?.dueDate || '');
  const [driveLink, setDriveLink] = useState(initialValues?.driveLink || '');
  const [assignMode, setAssignMode] = useState(
    startsWithAll ? 'all' : 'selected'
  );
  const [selectedIds, setSelectedIds] = useState(initialAssigned);
  const [errors, setErrors] = useState({});

  function handleToggleStudent(studentId) {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  function validate() {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter an assignment title.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a short description.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please choose a due date.';
    }
    if (!driveLink.trim()) {
      nextErrors.driveLink = 'Please enter a Google Drive link.';
    } else if (!isValidHttpUrl(driveLink)) {
      nextErrors.driveLink =
        'Link must start with https:// or http:// (for example https://drive.google.com/...).';
    }

    const finalAssigned = assignMode === 'all' ? allStudentIds : selectedIds;
    if (finalAssigned.length === 0) {
      nextErrors.assignedTo = 'Please select at least one student.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const assignedTo = assignMode === 'all' ? allStudentIds : selectedIds;
    onSubmit({
      title,
      description,
      dueDate,
      driveLink,
      assignedTo,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. React Hooks Practice Sheet"
          aria-invalid={Boolean(errors.title)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe what students need to complete and upload..."
          aria-invalid={Boolean(errors.description)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
            htmlFor="assignment-due-date"
            className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Due date
          </label>
          <input
            id="assignment-due-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            aria-invalid={Boolean(errors.dueDate)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.dueDate && (
            <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.dueDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="assignment-drive-link"
            className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Google Drive link
          </label>
          <input
            id="assignment-drive-link"
            type="url"
            value={driveLink}
            onChange={(event) => setDriveLink(event.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            aria-invalid={Boolean(errors.driveLink)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.driveLink && (
            <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.driveLink}
            </p>
          )}
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">
          Assign to
        </legend>

        <div className="flex flex-wrap gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="radio"
              name="assignMode"
              value="all"
              checked={assignMode === 'all'}
              onChange={() => setAssignMode('all')}
              className="h-4 w-4 accent-indigo-600"
            />
            <span>All students ({students.length})</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="radio"
              name="assignMode"
              value="selected"
              checked={assignMode === 'selected'}
              onChange={() => setAssignMode('selected')}
              className="h-4 w-4 accent-indigo-600"
            />
            <span>Selected students</span>
          </label>
        </div>

        {assignMode === 'selected' && (
          <div className="mt-3 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-950/60">
            {students.map((student) => (
              <label
                key={student.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-md p-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(student.id)}
                  onChange={() => handleToggleStudent(student.id)}
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                <span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {student.name}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {student.email}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}

        {errors.assignedTo && (
          <p role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-400">
            {errors.assignedTo}
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Link
          to="/professor"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
