import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../utils/assignmentHelpers.js';

export default function AssignmentCard({
  assignment,
  status,
  statusLabel,
  metaText,
  children,
  actions,
}) {
  const isOverdueCard = status === 'overdue';

  return (
    <article
      className={`rounded-xl border p-5 transition ${
        isOverdueCard
          ? 'border-rose-300 border-l-4 border-l-rose-500 bg-rose-50/40 dark:border-rose-900/70 dark:border-l-rose-500 dark:bg-rose-950/20'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {assignment.title}
            </h2>
            <StatusBadge status={status} label={statusLabel} />
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span
              className={
                isOverdueCard
                  ? 'font-semibold text-rose-700 dark:text-rose-300'
                  : ''
              }
            >
              Due: {formatDate(assignment.dueDate)}
              {isOverdueCard ? ' (past due)' : ''}
            </span>
            {metaText && <span>{metaText}</span>}
          </div>
        </div>

        {assignment.driveLink && (
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Open Drive link</span>
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14 3h7v7m0-7L10 14M5 7v12a2 2 0 0 0 2 2h12"
              />
            </svg>
          </a>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {assignment.description}
      </p>

      {children && <div className="mt-4">{children}</div>}

      {actions && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          {actions}
        </div>
      )}
    </article>
  );
}
