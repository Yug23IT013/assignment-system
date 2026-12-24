const STATUS_STYLES = {
  submitted: {
    label: 'Submitted',
    classes:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
  late: {
    label: 'Submitted late',
    classes:
      'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300',
  },
  pending: {
    label: 'Pending',
    classes:
      'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300',
  },
  overdue: {
    label: 'Overdue',
    classes:
      'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300',
  },
};

function StatusIcon({ status }) {
  if (status === 'submitted') {
    return (
      <svg
        aria-hidden="true"
        className="h-3 w-3 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
      </svg>
    );
  }
  if (status === 'overdue') {
    return (
      <svg
        aria-hidden="true"
        className="h-3 w-3 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v5m0 3.5h.01" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      className="h-3 w-3 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l2.5 1.5" />
    </svg>
  );
}

export default function StatusBadge({ status, label }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      <StatusIcon status={status} />
      <span>{label || style.label}</span>
    </span>
  );
}

export function TypeBadge({ type }) {
  const isGroup = type === 'group';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isGroup
          ? 'bg-violet-100 text-violet-800 dark:bg-violet-950/80 dark:text-violet-300'
          : 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300'
      }`}
    >
      {isGroup ? (
        <svg
          aria-hidden="true"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m18 0v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
          />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2m10-10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
          />
        </svg>
      )}
      <span>{isGroup ? 'Group' : 'Individual'}</span>
    </span>
  );
}
