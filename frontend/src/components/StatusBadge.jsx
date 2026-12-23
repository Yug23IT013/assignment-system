const STATUS_STYLES = {
  submitted: {
    label: 'Submitted',
    classes:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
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

export default function StatusBadge({ status, label }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      {label || style.label}
    </span>
  );
}
