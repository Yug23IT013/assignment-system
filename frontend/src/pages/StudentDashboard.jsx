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
import { getCurrentSemester } from '../utils/assignmentHelpers.js';

export default function StudentDashboard() {
  const { currentUser } = useContext(AppContext);

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      try {
        const data = await fetchCourses();
        if (!cancelled) {
          const loadedCourses = data.courses || [];
          setCourses(loadedCourses);
          const latestSemester = getCurrentSemester(loadedCourses);
          if (latestSemester) {
            setSemesterFilter(latestSemester);
          }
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
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  const currentSemester = getCurrentSemester(courses);
  const semesters = [
    ...new Set(courses.map((course) => course.semester).filter(Boolean)),
  ].sort((a, b) => (a === currentSemester ? -1 : b === currentSemester ? 1 : b.localeCompare(a)));

  const semesterCourses = courses.filter(
    (course) => semesterFilter === 'all' || course.semester === semesterFilter
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleCourses = semesterCourses.filter((course) => {
    return (
      !normalizedQuery ||
      course.code.toLowerCase().includes(normalizedQuery) ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      (course.description || '').toLowerCase().includes(normalizedQuery) ||
      (course.professor?.name || '').toLowerCase().includes(normalizedQuery)
    );
  });

  const totalAssignments = semesterCourses.reduce(
    (sum, course) => sum + (course.assignmentCount || 0),
    0
  );
  const totalCompleted = semesterCourses.reduce(
    (sum, course) => sum + (course.submittedCount || 0),
    0
  );
  const totalOverdue = semesterCourses.reduce(
    (sum, course) => sum + (course.overdueCount || 0),
    0
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            My Courses
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Welcome back, {currentUser.name}.{' '}
            {semesterFilter === 'all'
              ? 'Showing all enrolled courses.'
              : `Showing ${semesterFilter} courses.`}{' '}
            Switch semesters below anytime.
          </p>
        </div>

        {isLoading && <LoadingState message="Loading your courses..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && (
          <>
            {courses.length > 0 && (
              <section
                aria-label="Semester summary"
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {semesterCourses.length}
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
                semesterFilter={semesterFilter}
                onSemesterChange={setSemesterFilter}
                semesters={semesters}
                defaultSemester={currentSemester || 'all'}
                currentSemester={currentSemester}
              />
            )}

            {courses.length === 0 ? (
              <EmptyState
                title="No courses enrolled yet"
                description="Once you are enrolled in courses for this semester, they will appear here."
              />
            ) : visibleCourses.length === 0 ? (
              <EmptyState
                title="No matching courses"
                description="Try changing your search text or resetting the semester filter."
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
