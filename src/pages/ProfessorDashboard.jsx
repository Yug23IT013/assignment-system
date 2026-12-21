import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  getProfessorStatus,
} from '../utils/assignmentHelpers.js';
import {
  deleteAssignment,
  getAssignments,
  getSubmissions,
} from '../utils/storage.js';

export default function ProfessorDashboard() {
  const { currentUser } = useContext(AppContext);

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [allAssignments, allSubmissions] = await Promise.all([
          getAssignments(),
          getSubmissions(),
        ]);
        if (!cancelled) {
          setAssignments(allAssignments);
          setSubmissions(allSubmissions);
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

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setActionError('');
    try {
      await deleteAssignment(pendingDelete.id, currentUser.id);
      setAssignments((prev) =>
        prev.filter((item) => item.id !== pendingDelete.id)
      );
      setSubmissions((prev) =>
        prev.filter((item) => item.assignmentId !== pendingDelete.id)
      );
      setPendingDelete(null);
    } catch (err) {
      setActionError(err.message || 'Could not delete assignment.');
    } finally {
      setIsDeleting(false);
    }
  }

  // Only show assignments created by the logged-in professor
  const ownAssignments = assignments
    .filter((assignment) => assignment.createdBy === currentUser.id)
    .map((assignment) => {
      const totalAssigned = assignment.assignedTo.length;
      const submittedCount = submissions.filter(
        (sub) =>
          sub.assignmentId === assignment.id &&
          assignment.assignedTo.includes(sub.studentId)
      ).length;
      const status = getProfessorStatus(
        assignment.dueDate,
        submittedCount,
        totalAssigned
      );
      return {
        ...assignment,
        totalAssigned,
        submittedCount,
        status,
      };
    });

  const visibleAssignments = filterAndSortAssignments(
    ownAssignments,
    searchQuery,
    statusFilter,
    sortOrder
  );

  function getBadgeLabel(status) {
    if (status === 'submitted') return 'All Submitted';
    if (status === 'overdue') return 'Overdue';
    return 'In Progress';
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Manage Assignments
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Welcome, {currentUser.name}. Create coursework and track each
              student&apos;s submission status.
            </p>
          </div>

          <Link
            to="/assignments/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <span aria-hidden="true">+</span>
            <span>New Assignment</span>
          </Link>
        </div>

        {isLoading && <LoadingState message="Loading your assignments..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && (
          <>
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
              statusLabels={{
                pending: 'In Progress',
                submitted: 'All Submitted',
                overdue: 'Overdue',
              }}
            />

            {ownAssignments.length === 0 && (
              <EmptyState
                title="No assignments created yet"
                description="Create your first assignment to assign it to students and track submissions."
                action={
                  <Link
                    to="/assignments/new"
                    className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    Create Assignment
                  </Link>
                }
              />
            )}

            {ownAssignments.length > 0 && visibleAssignments.length === 0 && (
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
                    statusLabel={getBadgeLabel(assignment.status)}
                    metaText={`${assignment.totalAssigned} student${
                      assignment.totalAssigned === 1 ? '' : 's'
                    } assigned`}
                    actions={
                      <>
                        <Link
                          to={`/assignments/${assignment.id}`}
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
                        >
                          View Status
                        </Link>
                        <Link
                          to={`/assignments/${assignment.id}/edit`}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setActionError('');
                            setPendingDelete(assignment);
                          }}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/70 dark:text-rose-300 dark:hover:bg-rose-950/50"
                        >
                          Delete
                        </button>
                      </>
                    }
                  >
                    <ProgressBar
                      compact
                      completed={assignment.submittedCount}
                      total={assignment.totalAssigned}
                      label={`${assignment.submittedCount} of ${assignment.totalAssigned} students submitted`}
                    />
                  </AssignmentCard>
                ))}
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
            ? `Are you sure you want to delete "${pendingDelete.title}"? This will also remove all student submission records for it.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setPendingDelete(null);
          setActionError('');
        }}
      />
    </div>
  );
}
