import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import CourseFilterBar from '../components/CourseFilterBar.jsx';
import CourseFormModal from '../components/CourseFormModal.jsx';
import Navbar from '../components/Navbar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import { createCourse, fetchCourses } from '../utils/api.js';

export default function ProfessorDashboard() {
  const { currentUser, showToast } = useContext(AppContext);

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');

  useEffect(() => {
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
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  async function handleCreateCourse(payload) {
    setIsCreating(true);
    setCreateError('');
    try {
      const data = await createCourse(payload);
      setCourses((prev) => [...prev, data.course]);
      setIsModalOpen(false);
      showToast(`Course "${data.course.code}" created!`, 'success');
      return true;
    } catch (err) {
      setCreateError(err.message || 'Could not create course.');
      return false;
    } finally {
      setIsCreating(false);
    }
  }

  const semesters = [
    ...new Set(courses.map((course) => course.semester).filter(Boolean)),
  ].sort();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleCourses = courses.filter((course) => {
    const matchesSearch =
      !normalizedQuery ||
      course.code.toLowerCase().includes(normalizedQuery) ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      (course.description || '').toLowerCase().includes(normalizedQuery);
    const matchesSemester =
      semesterFilter === 'all' || course.semester === semesterFilter;
    return matchesSearch && matchesSemester;
  });

  const totalAssignments = courses.reduce(
    (sum, course) => sum + (course.assignmentCount || 0),
    0
  );
  const totalOverdue = courses.reduce(
    (sum, course) => sum + (course.overdueCount || 0),
    0
  );
  const totalReceived = courses.reduce(
    (sum, course) => sum + (course.completedTotal || 0),
    0
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Welcome, {currentUser.name}. Select a course to manage assignments
              and track student or group acknowledgements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreateError('');
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <span aria-hidden="true">+</span>
            <span>New Course</span>
          </button>
        </div>

        {isLoading && <LoadingState message="Loading your courses..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && (
          <>
            {courses.length > 0 && (
              <section
                aria-label="Teaching overview"
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {courses.length}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Active Courses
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
                    {totalReceived}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Acknowledgements
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-rose-700 dark:text-rose-400">
                    {totalOverdue}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Past Deadline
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
              />
            )}

            {courses.length === 0 ? (
              <EmptyState
                title="No courses created yet"
                description="Create your first course to start posting assignments and tracking submissions."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setCreateError('');
                      setIsModalOpen(true);
                    }}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    Create Course
                  </button>
                }
              />
            ) : visibleCourses.length === 0 ? (
              <EmptyState
                title="No matching courses"
                description="Try changing your search text or resetting the semester filter."
              />
            ) : (
              <section
                aria-label="Course cards"
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibleCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    role="professor"
                    to={`/professor/courses/${course._id}`}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <CourseFormModal
        isOpen={isModalOpen}
        isSaving={isCreating}
        serverError={createError}
        onSubmit={handleCreateCourse}
        onClose={() => {
          setIsModalOpen(false);
          setCreateError('');
        }}
      />
    </div>
  );
}
