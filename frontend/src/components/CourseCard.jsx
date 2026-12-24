import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar.jsx';

const ACCENT_MAP = {
  indigo: {
    bar: 'bg-indigo-600 dark:bg-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  },
  emerald: {
    bar: 'bg-emerald-600 dark:bg-emerald-500',
    badge:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
  amber: {
    bar: 'bg-amber-500 dark:bg-amber-400',
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
  sky: {
    bar: 'bg-sky-600 dark:bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  },
  rose: {
    bar: 'bg-rose-600 dark:bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  },
  violet: {
    bar: 'bg-violet-600 dark:bg-violet-500',
    badge:
      'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
};

export default function CourseCard({ course, to, role }) {
  const accent = ACCENT_MAP[course.accentColor] || ACCENT_MAP.indigo;

  const isProfessor = role === 'professor';
  const progressCompleted = isProfessor
    ? course.completedTotal || 0
    : course.submittedCount || 0;
  const progressTotal = isProfessor
    ? course.expectedTotal || 0
    : course.assignmentCount || 0;
  const progressLabel = isProfessor
    ? `${progressCompleted} of ${progressTotal} submissions received`
    : `${progressCompleted} of ${progressTotal} completed`;

  return (
    <Link
      to={to}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className={`h-2 w-full ${accent.bar}`} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-md px-2.5 py-0.5 text-xs font-bold tracking-wide ${accent.badge}`}
          >
            {course.code}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Semester {course.semester}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
          {course.title}
        </h2>

        {course.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
            {course.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          {isProfessor ? (
            <>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium dark:bg-slate-800">
                {course.assignmentCount || 0} assignment
                {course.assignmentCount === 1 ? '' : 's'}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium dark:bg-slate-800">
                {course.enrolledCount || 0} student
                {course.enrolledCount === 1 ? '' : 's'}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium dark:bg-slate-800">
                {course.groupCount || 0} group
                {course.groupCount === 1 ? '' : 's'}
              </span>
            </>
          ) : (
            <>
              {course.professor?.name && (
                <span>By {course.professor.name}</span>
              )}
              {course.myGroup && (
                <span className="rounded-full bg-violet-50 px-2.5 py-0.5 font-medium text-violet-700 dark:bg-violet-950/70 dark:text-violet-300">
                  {course.myGroup.name}
                  {course.myGroup.isLeader ? ' (Leader)' : ''}
                </span>
              )}
            </>
          )}

          {course.overdueCount > 0 && (
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-700 dark:bg-rose-950/80 dark:text-rose-300">
              {course.overdueCount} overdue
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          {progressTotal > 0 ? (
            <ProgressBar
              compact
              completed={progressCompleted}
              total={progressTotal}
              label={progressLabel}
            />
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No assignments posted yet
            </p>
          )}

          <div className="mt-4 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <span>Open course assignments</span>
            <span
              aria-hidden="true"
              className="transition group-hover:translate-x-0.5"
            >
              &rarr;
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
