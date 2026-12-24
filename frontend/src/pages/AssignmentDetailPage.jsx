import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import StatusBadge, { TypeBadge } from '../components/StatusBadge.jsx';
import {
  deleteAssignment,
  fetchAssignmentTracking,
} from '../utils/api.js';
import { formatDateTime } from '../utils/assignmentHelpers.js';

export default function AssignmentDetailPage() {
  const { courseId, assignmentId } = useParams();
  const { showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [tracking, setTracking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [viewFilter, setViewFilter] = useState('all');

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTracking() {
      try {
        const data = await fetchAssignmentTracking(assignmentId);
        if (!cancelled) {
          setTracking(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load assignment tracking.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadTracking();
    return () => {
      cancelled = true;
    };
  }, [assignmentId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError('');
    setReloadKey((count) => count + 1);
  }

  async function handleConfirmDelete() {
    if (!tracking?.assignment) return;
    setIsDeleting(true);
    try {
      await deleteAssignment(tracking.assignment._id);
      showToast(`Deleted "${tracking.assignment.title}".`, 'info');
      navigate(`/professor/courses/${courseId}`);
    } catch (err) {
      showToast(err.message || 'Could not delete assignment.', 'error');
      setIsDeleting(false);
    }
  }

  const isGroup = tracking?.submissionType === 'group';
  const unitLabel = isGroup ? 'groups' : 'students';
  const allRows = tracking ? [...tracking.submitted, ...tracking.pending] : [];
  const visibleRows =
    viewFilter === 'submitted'
      ? tracking?.submitted || []
      : viewFilter === 'pending'
      ? tracking?.pending || []
      : allRows;

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'My Courses', to: '/professor' },
            {
              label: tracking?.course?.code || 'Course',
              to: `/professor/courses/${courseId}`,
            },
            { label: tracking?.assignment?.title || 'Tracking' },
          ]}
        />

        {isLoading && <LoadingState message="Loading submission tracking..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && tracking && (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {tracking.assignment.title}
                    </h1>
                    <TypeBadge type={tracking.submissionType} />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    Deadline: {formatDateTime(tracking.assignment.deadline)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/professor/courses/${courseId}/assignments/${assignmentId}/edit`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowDeleteDialog(true)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-900/70 dark:text-rose-300 dark:hover:bg-rose-950/50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {tracking.assignment.description}
              </p>

              {tracking.assignment.oneDriveLink && (
                <a
                  href={tracking.assignment.oneDriveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open OneDrive link &rarr;
                </a>
              )}

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {tracking.totalCount}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Total {unitLabel}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                  <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    {tracking.submittedCount}
                  </p>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Submitted
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40">
                  <p className="text-xl font-bold text-amber-800 dark:text-amber-300">
                    {tracking.pendingCount}
                  </p>
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    Not Submitted
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <ProgressBar
                  completed={tracking.submittedCount}
                  total={tracking.totalCount}
                  label={`${tracking.submittedCount} of ${tracking.totalCount} ${unitLabel} submitted`}
                />
              </div>
            </section>

            <section aria-labelledby="tracking-list-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="tracking-list-heading"
                  className="text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  {isGroup ? 'Group Breakdown' : 'Student Breakdown'}
                </h2>

                <div
                  role="tablist"
                  aria-label="Filter submission list"
                  className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
                >
                  {[
                    { id: 'all', label: `All (${allRows.length})` },
                    {
                      id: 'submitted',
                      label: `Submitted (${tracking.submittedCount})`,
                    },
                    {
                      id: 'pending',
                      label: `Not Submitted (${tracking.pendingCount})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={viewFilter === tab.id}
                      onClick={() => setViewFilter(tab.id)}
                      className={`rounded-md px-3 py-1.5 transition ${
                        viewFilter === tab.id
                          ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {visibleRows.length === 0 ? (
                <EmptyState
                  title={
                    tracking.totalCount === 0
                      ? isGroup
                        ? 'No groups formed yet'
                        : 'No students enrolled yet'
                      : 'No records match this filter'
                  }
                  description={
                    tracking.totalCount === 0
                      ? isGroup
                        ? 'Students will appear here once they create or join groups in this course.'
                        : 'Enrolled students will appear here.'
                      : 'Switch tabs above to inspect other entries.'
                  }
                />
              ) : isGroup ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {visibleRows.map((group) => (
                    <article
                      key={group._id}
                      className={`rounded-xl border p-5 ${
                        group.status === 'overdue'
                          ? 'border-rose-300 border-l-4 border-l-rose-500 bg-rose-50/40 dark:border-rose-900/70 dark:bg-rose-950/20'
                          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {group.name}
                        </h3>
                        <StatusBadge
                          status={group.isLate ? 'late' : group.status}
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        {group.submittedAt ? (
                          <span
                            className={`font-medium ${
                              group.isLate
                                ? 'text-orange-700 dark:text-orange-300'
                                : 'text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            Acknowledged by {group.acknowledgedBy?.name || 'Leader'}{' '}
                            on {formatDateTime(group.submittedAt)}
                            {group.isLate ? ' (late)' : ''}
                          </span>
                        ) : (
                          'Not acknowledged yet'
                        )}
                      </p>

                      <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Members ({group.members.length})
                        </p>
                        <ul className="space-y-1 text-sm">
                          {group.members.map((member) => {
                            const isLeader =
                              group.leader?._id === member._id;
                            return (
                              <li
                                key={member._id}
                                className="flex items-center justify-between gap-2"
                              >
                                <span className="text-slate-800 dark:text-slate-200">
                                  {member.name}
                                </span>
                                {isLeader && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                    Leader
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Student
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Acknowledged at
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {visibleRows.map((student) => (
                        <tr
                          key={student._id}
                          className={
                            student.status === 'overdue'
                              ? 'bg-rose-50/40 dark:bg-rose-950/20'
                              : ''
                          }
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {student.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {student.email}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge
                              status={student.isLate ? 'late' : student.status}
                            />
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                            {student.submittedAt
                              ? `${formatDateTime(student.submittedAt)}${
                                  student.isLate ? ' (late)' : ''
                                }`
                              : 'Not submitted yet'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {isGroup && tracking.ungroupedStudents?.length > 0 && (
              <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
                <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Students not in any group ({tracking.ungroupedStudents.length})
                </h3>
                <p className="mt-1 text-xs text-amber-800/90 dark:text-amber-300/90">
                  These enrolled students cannot submit until they create or join
                  a group:{' '}
                  {tracking.ungroupedStudents.map((s) => s.name).join(', ')}.
                </p>
              </section>
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete assignment"
        message={
          tracking?.assignment
            ? `Are you sure you want to delete "${tracking.assignment.title}"? All submission records for this assignment will also be removed.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
