import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import AssignmentCard from '../components/AssignmentCard.jsx';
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
  filterAndSortAssignments,
  findSubmission,
  formatDateTime,
  getStudentStatus,
} from '../utils/assignmentHelpers.js';
import {
  getAssignments,
  getSubmissions,
  getUsers,
  submitAssignment,
} from '../utils/storage.js';

export default function StudentDashboard() {
  const { currentUser } = useContext(AppContext);

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');

  // Two-step submission dialog state
  const [pendingSubmit, setPendingSubmit] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [allAssignments, allSubmissions, allUsers] = await Promise.all([
          getAssignments(),
          getSubmissions(),
          getUsers(),
        ]);
        if (!cancelled) {
          setAssignments(allAssignments);
          setSubmissions(allSubmissions);
          setUsers(allUsers);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load your assignments.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  function getProfessorName(professorId) {
    const prof = users.find((user) => user.id === professorId);
    return prof ? prof.name : 'Professor';
  }

  async function handleConfirmSubmit() {
    if (!pendingSubmit) return;
    setIsSubmitting(true);
    setActionError('');
    try {
      const newSubmission = await submitAssignment(
        pendingSubmit.id,
        currentUser.id
      );
      setSubmissions((prev) => [...prev, newSubmission]);
      setPendingSubmit(null);
    } catch (err) {
      setActionError(err.message || 'Could not submit assignment.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // Only show assignments assigned to the logged-in student
  const studentAssignments = assignments
    .filter((assignment) => assignment.assignedTo.includes(currentUser.id))
    .map((assignment) => {
      const submission = findSubmission(
        submissions,
        assignment.id,
        currentUser.id
      );
      return {
        ...assignment,
        submission,
        status: getStudentStatus(assignment.dueDate, submission),
      };
    });

  const totalCount = studentAssignments.length;
  const submittedCount = studentAssignments.filter(
    (item) => item.status === 'submitted'
  ).length;
  const pendingCount = studentAssignments.filter(
    (item) => item.status === 'pending'
  ).length;
  const overdueCount = studentAssignments.filter(
    (item) => item.status === 'overdue'
  ).length;

  const visibleAssignments = filterAndSortAssignments(
    studentAssignments,
    searchQuery,
    statusFilter,
    sortOrder
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            My Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Welcome back, {currentUser.name}. Track deadlines and confirm each
            submission once uploaded to Drive.
          </p>
        </div>

        {isLoading && <LoadingState message="Loading your assignments..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && (
          <>
            <section
              aria-label="Submission progress"
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <ProgressBar
                completed={submittedCount}
                total={totalCount}
                label={`${submittedCount} of ${totalCount} submitted`}
              />

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {submittedCount}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Submitted
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/40">
                  <p className="text-lg font-bold text-amber-800 dark:text-amber-300">
                    {pendingCount}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Pending
                  </p>
                </div>
                <div className="rounded-lg bg-rose-50 p-3 dark:bg-rose-950/40">
                  <p className="text-lg font-bold text-rose-800 dark:text-rose-300">
                    {overdueCount}
                  </p>
                  <p className="text-xs text-rose-700 dark:text-rose-400">
                    Overdue
                  </p>
                </div>
              </div>
            </section>

            {actionError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {actionError}
              </div>
            )}

            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
            />

            {totalCount === 0 && (
              <EmptyState
                title="No assignments assigned yet"
                description="When your professors assign coursework to you, it will appear here."
              />
            )}

            {totalCount > 0 && visibleAssignments.length === 0 && (
              <EmptyState
                title="No matching assignments"
                description="Try changing your search text or resetting the status filter."
              />
            )}

            {visibleAssignments.length > 0 && (
              <div className="space-y-4">
                {visibleAssignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    status={assignment.status}
                    metaText={`By ${getProfessorName(assignment.createdBy)}`}
                    actions={
                      assignment.submission ? (
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Submitted on {formatDateTime(assignment.submission.submittedAt)}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActionError('');
                            setPendingSubmit(assignment);
                          }}
                          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                        >
                          Submit
                        </button>
                      )
                    }
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        isOpen={pendingSubmit !== null}
        title="Confirm assignment submission"
        message={
          pendingSubmit
            ? `Have you finished uploading your work for "${pendingSubmit.title}" to the Google Drive folder? Once submitted, it will be marked as submitted.`
            : ''
        }
        confirmLabel="Confirm Submit"
        cancelLabel="Not yet"
        isBusy={isSubmitting}
        onConfirm={handleConfirmSubmit}
        onCancel={() => {
          setPendingSubmit(null);
          setActionError('');
        }}
      />
    </div>
  );
}
