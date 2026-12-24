import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import CourseFilterBar from '../components/CourseFilterBar.jsx';
import Navbar from '../components/Navbar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import { fetchCourses } from '../utils/api.js';

export default function StudentDashboard() {
  const { currentUser } = useContext(AppContext);

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const studentSemester = currentUser?.semester || '';

  useEffect(() => {
    if (!studentSemester) {
      return undefined;
    }

    let cancelled = false;

    async function loadCourses() {
      try {
        const data = await fetchCourses();
        if (!cancelled) {
          setCourses(data.courses || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load your courses.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, [studentSemester, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleCourses = courses.filter((course) => {
    return (
      !normalizedQuery ||
      course.code.toLowerCase().includes(normalizedQuery) ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      (course.description || '').toLowerCase().includes(normalizedQuery) ||
      (course.professor?.name || '').toLowerCase().includes(normalizedQuery)
    );
  });

  const totalAssignments = courses.reduce(
    (sum, course) => sum + (course.assignmentCount || 0),
    0
  );
  const totalCompleted = courses.reduce(
    (sum, course) => sum + (course.submittedCount || 0),
    0
  );
  const totalOverdue = courses.reduce(
    (sum, course) => sum + (course.overdueCount || 0),
    0
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Welcome back, {currentUser.name}. Pick a course to view deadlines,
              join a group, and acknowledge submitted work.
            </p>
          </div>

          {studentSemester && (
            <span
              title="Semester is locked once selected"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300"
            >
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
                  d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z"
                />
              </svg>
              <span>Semester {studentSemester}</span>
            </span>
          )}
        </div>

        {studentSemester && isLoading && (
          <LoadingState message="Loading your courses..." />
        )}

        {studentSemester && !isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {studentSemester && !isLoading && !error && (
          <>
            {courses.length > 0 && (
              <section
                aria-label="Semester summary"
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {courses.length}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Enrolled Courses
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {totalAssignments}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Total Assignments
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                    {totalCompleted}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Acknowledged
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-rose-700 dark:text-rose-400">
                    {totalOverdue}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Overdue
                  </p>
                </div>
              </section>
            )}

            {courses.length > 0 && (
              <CourseFilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                showSemesterFilter={false}
              />
            )}

            {courses.length === 0 ? (
              <EmptyState
                title="No courses enrolled yet"
                description={`You have no enrolled courses for Semester ${studentSemester} yet.`}
              />
            ) : visibleCourses.length === 0 ? (
              <EmptyState
                title="No matching courses"
                description="Try changing your search text or resetting the filter."
              />
            ) : (
              <section
                aria-label="Enrolled course cards"
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibleCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    role="student"
                    to={`/student/courses/${course._id}`}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
