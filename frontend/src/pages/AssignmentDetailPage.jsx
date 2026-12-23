import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  findSubmission,
  formatDate,
  formatDateTime,
  getStudentStatus,
} from '../utils/assignmentHelpers.js';
import {
  deleteAssignment,
  getAssignmentById,
  getSubmissions,
  getUsers,
} from '../utils/storage.js';

export default function AssignmentDetailPage() {
  const { id } = useParams();
  const { currentUser } = useContext(AppContext);
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      try {
        const [foundAssignment, allUsers, allSubmissions] = await Promise.all([
          getAssignmentById(id),
          getUsers(),
          getSubmissions(),
        ]);

        if (cancelled) return;
        if (!foundAssignment) {
          setError('Assignment not found.');
        } else if (foundAssignment.createdBy !== currentUser.id) {
          setError('You can only view submissions for your own assignments.');
        } else {
          setAssignment(foundAssignment);
          setUsers(allUsers);
          setSubmissions(allSubmissions);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load assignment details.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [id, currentUser.id]);

  async function handleConfirmDelete() {
    if (!assignment) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteAssignment(assignment.id, currentUser.id);
      navigate('/professor');
    } catch (err) {
      setDeleteError(err.message || 'Could not delete assignment.');
      setIsDeleting(false);
    }
  }

  const assignedStudents = assignment
    ? assignment.assignedTo
        .map((studentId) => users.find((user) => user.id === studentId))
        .filter(Boolean)
        .map((student) => {
          const submission = findSubmission(
            submissions,
            assignment.id,
            student.id
          );
          return {
            ...student,
            submission,
            status: getStudentStatus(assignment.dueDate, submission),
          };
        })
    : [];

  const submittedCount = assignedStudents.filter(
    (student) => student.status === 'submitted'
  ).length;

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            to="/professor"
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            &larr; Back to dashboard
          </Link>
        </div>

        {isLoading && <LoadingState message="Loading submission status..." />}

        {!isLoading && error && <ErrorState message={error} />}

        {!isLoading && !error && assignment && (
          <>
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {assignment.title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Due: {formatDate(assignment.dueDate)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/assignments/${assignment.id}/edit`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError('');
                      setShowDeleteDialog(true);
                    }}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/70 dark:text-rose-300 dark:hover:bg-rose-950/50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {assignment.description}
              </p>

              {assignment.driveLink && (
                <a
                  href={assignment.driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open Google Drive folder &rarr;
                </a>
              )}

              {deleteError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  {deleteError}
                </div>
              )}

              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                <ProgressBar
                  completed={submittedCount}
                  total={assignedStudents.length}
                  label={`${submittedCount} of ${assignedStudents.length} students submitted`}
                />
              </div>
            </section>

            <section aria-labelledby="student-status-heading">
              <h2
                id="student-status-heading"
                className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Student Submission Status
              </h2>

              {assignedStudents.length === 0 ? (
                <EmptyState
                  title="No students assigned"
                  description="Edit this assignment to assign it to one or more students."
                />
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
                          Submitted at
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {assignedStudents.map((student) => (
                        <tr
                          key={student.id}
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
                            <StatusBadge status={student.status} />
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                            {student.submission
                              ? formatDateTime(student.submission.submittedAt)
                              : 'Not submitted yet'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete assignment"
        message={
          assignment
            ? `Are you sure you want to delete "${assignment.title}"? This will also remove all student submission records for it.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowDeleteDialog(false);
          setDeleteError('');
        }}
      />
    </div>
  );
}
