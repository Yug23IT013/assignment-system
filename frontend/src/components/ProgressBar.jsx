export default function ProgressBar({
  completed,
  total,
  label,
  compact = false,
}) {
  const safeTotal = total > 0 ? total : 0;
  const percent =
    safeTotal > 0 ? Math.min(100, Math.round((completed / safeTotal) * 100)) : 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          {percent}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={completed}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${
          compact ? 'h-2' : 'h-3'
        }`}
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
