import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import AssignmentCard from '../components/AssignmentCard.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import {
  deleteAssignment,
  fetchCourseAssignments,
  fetchCourseById,
} from '../utils/api.js';
import { filterAndSortAssignments } from '../utils/assignmentHelpers.js';

export default function ProfessorCoursePage() {
  const { courseId } = useParams();
  const { showToast } = useContext(AppContext);

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourseData() {
      try {
        const [courseData, assignmentData] = await Promise.all([
          fetchCourseById(courseId),
          fetchCourseAssignments(courseId),
        ]);
        if (!cancelled) {
          setCourse(courseData.course);
          setAssignments(assignmentData.assignments || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load course assignments.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadCourseData();
    return () => {
      cancelled = true;
    };
  }, [courseId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteAssignment(pendingDelete._id);
      setAssignments((prev) =>
        prev.filter((item) => item._id !== pendingDelete._id)
      );
      showToast(`Deleted "${pendingDelete.title}".`, 'info');
      setPendingDelete(null);
    } catch (err) {
      showToast(err.message || 'Could not delete assignment.', 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  function getBadgeLabel(status) {
    if (status === 'submitted') return 'All Submitted';
    if (status === 'overdue') return 'Overdue';
    return 'In Progress';
  }

  const visibleAssignments = filterAndSortAssignments(
    assignments,
    searchQuery,
    statusFilter,
    sortOrder,
    typeFilter
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'My Courses', to: '/professor' },
            { label: course ? `${course.code} — ${course.title}` : 'Course' },
          ]}
        />

        {isLoading && <LoadingState message="Loading course assignments..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && course && (
          <>
            <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {course.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Semester {course.semester}
                  </span>
                  <span className="text-xs text-slate-400">&bull;</span>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {course.enrolledCount || 0} enrolled student
                    {course.enrolledCount === 1 ? '' : 's'}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {course.title}
                </h1>
                {course.description && (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {course.description}
                  </p>
                )}
              </div>

              <Link
                to={`/professor/courses/${courseId}/assignments/new`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <span aria-hidden="true">+</span>
                <span>New Assignment</span>
              </Link>
            </header>

            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              typeFilter={typeFilter}
              onTypeChange={setTypeFilter}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
              statusLabels={{
                pending: 'In Progress',
                submitted: 'All Submitted',
                overdue: 'Overdue',
              }}
            />

            {assignments.length === 0 && (
              <EmptyState
                title="No assignments posted yet"
                description="Create your first individual or group assignment for this course."
                action={
                  <Link
                    to={`/professor/courses/${courseId}/assignments/new`}
                    className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    Create Assignment
                  </Link>
                }
              />
            )}

            {assignments.length > 0 && visibleAssignments.length === 0 && (
              <EmptyState
                title="No matching assignments"
                description="Try adjusting your search or resetting the filters."
              />
            )}

            {visibleAssignments.length > 0 && (
              <div className="space-y-4">
                {visibleAssignments.map((assignment) => {
                  const unit =
                    assignment.submissionType === 'group' ? 'group' : 'student';
                  const unitPlural =
                    assignment.totalCount === 1 ? unit : `${unit}s`;

                  return (
                    <AssignmentCard
                      key={assignment._id}
                      assignment={assignment}
                      status={assignment.status}
                      statusLabel={getBadgeLabel(assignment.status)}
                      metaText={`${assignment.totalCount} ${unitPlural} tracked`}
                      actions={
                        <>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {assignment.totalCount - assignment.submittedCount}{' '}
                            remaining
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/professor/courses/${courseId}/assignments/${assignment._id}`}
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
                            >
                              View Tracking
                            </Link>
                            <Link
                              to={`/professor/courses/${courseId}/assignments/${assignment._id}/edit`}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(assignment)}
                              className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-900/70 dark:text-rose-300 dark:hover:bg-rose-950/50"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      }
                    >
                      <ProgressBar
                        compact
                        completed={assignment.submittedCount}
                        total={assignment.totalCount}
                        label={`${assignment.submittedCount} of ${assignment.totalCount} ${unit}s submitted`}
                      />
                    </AssignmentCard>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Delete assignment"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.title}"? All submission records for this assignment will also be removed.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
