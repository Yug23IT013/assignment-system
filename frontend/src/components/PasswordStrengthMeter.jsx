import { getPasswordChecks } from '../utils/assignmentHelpers.js';

const STRENGTH_META = {
  weak: {
    label: 'Weak',
    text: 'text-rose-600 dark:text-rose-400',
    bar: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    text: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  strong: {
    label: 'Strong',
    text: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
  },
};

export default function PasswordStrengthMeter({ password }) {
  if (!password) return null;

  const { rules, score, strength } = getPasswordChecks(password);
  const meta = STRENGTH_META[strength];
  const percent = Math.round((score / rules.length) * 100);

  return (
    <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-400">
          Password strength
        </span>
        <span className={`font-semibold ${meta.text}`}>{meta.label}</span>
      </div>

      <div
        role="progressbar"
        aria-label="Password strength"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={rules.length}
        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className={`h-full rounded-full transition-all duration-200 ${meta.bar}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-2.5 grid gap-1 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-center gap-1.5 text-[11px] ${
              rule.passed
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <span aria-hidden="true" className="font-bold">
              {rule.passed ? '✓' : '○'}
            </span>
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
