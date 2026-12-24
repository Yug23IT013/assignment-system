import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import AssignmentCard from '../components/AssignmentCard.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FilterBar from '../components/FilterBar.jsx';
import GroupPanel from '../components/GroupPanel.jsx';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateBanner.jsx';
import {
  acknowledgeAssignment,
  createGroup,
  fetchCourseAssignments,
  fetchCourseById,
  fetchCourseGroups,
  joinGroup,
  leaveGroup,
} from '../utils/api.js';
import {
  filterAndSortAssignments,
  formatDateTime,
} from '../utils/assignmentHelpers.js';

export default function StudentCoursePage() {
  const { courseId } = useParams();
  const { currentUser, showToast } = useContext(AppContext);

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeTab, setActiveTab] = useState('assignments');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');

  const [pendingAck, setPendingAck] = useState(null);
  const [isAcknowledging, setIsAcknowledging] = useState(false);
  const [pendingLeaveGroup, setPendingLeaveGroup] = useState(null);
  const [isGroupBusy, setIsGroupBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourseData() {
      try {
        const [courseData, assignmentData, groupData] = await Promise.all([
          fetchCourseById(courseId),
          fetchCourseAssignments(courseId),
          fetchCourseGroups(courseId),
        ]);
        if (!cancelled) {
          setCourse(courseData.course);
          setAssignments(assignmentData.assignments || []);
          setGroups(groupData.groups || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load course details.');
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

  async function refreshCourseState() {
    const [assignmentData, groupData] = await Promise.all([
      fetchCourseAssignments(courseId),
      fetchCourseGroups(courseId),
    ]);
    setAssignments(assignmentData.assignments || []);
    setGroups(groupData.groups || []);
  }

  async function handleConfirmAcknowledge() {
    if (!pendingAck) return;
    setIsAcknowledging(true);
    try {
      const data = await acknowledgeAssignment(pendingAck._id);
      setAssignments((prev) =>
        prev.map((item) =>
          item._id === pendingAck._id
            ? {
                ...item,
                status: 'submitted',
                isLate: Boolean(data.isLate),
                submission: data.submission,
              }
            : item
        )
      );
      showToast(
        pendingAck.submissionType === 'group'
          ? 'Group assignment acknowledged for your entire team!'
          : data.isLate
          ? 'Assignment acknowledged (marked submitted late).'
          : 'Assignment acknowledged!',
        'success'
      );
      setPendingAck(null);
    } catch (err) {
      showToast(err.message || 'Could not acknowledge assignment.', 'error');
    } finally {
      setIsAcknowledging(false);
    }
  }

  async function handleCreateGroup(name) {
    setIsGroupBusy(true);
    try {
      await createGroup(courseId, name);
      await refreshCourseState();
      showToast(`Created group "${name}". You are now the leader!`, 'success');
      return true;
    } catch (err) {
      showToast(err.message || 'Could not create group.', 'error');
      return false;
    } finally {
      setIsGroupBusy(false);
    }
  }

  async function handleJoinGroup(groupId, groupName) {
    setIsGroupBusy(true);
    try {
      await joinGroup(groupId);
      await refreshCourseState();
      showToast(`Joined "${groupName}"!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not join group.', 'error');
    } finally {
      setIsGroupBusy(false);
    }
  }

  async function handleConfirmLeaveGroup() {
    if (!pendingLeaveGroup) return;
    setIsGroupBusy(true);
    try {
      const data = await leaveGroup(pendingLeaveGroup._id);
      await refreshCourseState();
      showToast(data.message || 'Left group.', 'info');
      setPendingLeaveGroup(null);
    } catch (err) {
      showToast(err.message || 'Could not leave group.', 'error');
    } finally {
      setIsGroupBusy(false);
    }
  }

  const myGroup = groups.find((group) =>
    group.members.some((member) => member._id === currentUser._id)
  );
  const isGroupLeader = Boolean(
    myGroup && myGroup.leader?._id === currentUser._id
  );

  const totalCount = assignments.length;
  const submittedCount = assignments.filter(
    (item) => item.status === 'submitted'
  ).length;

  const visibleAssignments = filterAndSortAssignments(
    assignments,
    searchQuery,
    statusFilter,
    sortOrder,
    typeFilter
  );

  function renderAssignmentFooter(assignment) {
    const isGroup = assignment.submissionType === 'group';

    if (assignment.submission) {
      const ackBy = assignment.submission.submittedBy?.name;
      const ackTime = formatDateTime(assignment.submission.submittedAt);

      return (
        <p
          className={`inline-flex items-center gap-1.5 text-sm font-medium ${
            assignment.isLate
              ? 'text-orange-700 dark:text-orange-300'
              : 'text-emerald-700 dark:text-emerald-300'
          }`}
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 13 4 4L19 7"
            />
          </svg>
          <span>
            {isGroup
              ? `Acknowledged by ${ackBy || 'Group Leader'} on ${ackTime}`
              : `Acknowledged on ${ackTime}`}
            {assignment.isLate ? ' (submitted late)' : ''}
          </span>
        </p>
      );
    }

    if (isGroup && !myGroup) {
      return (
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
            You are not part of any group. Create or join one to submit this
            assignment.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('groups')}
            className="shrink-0 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            Create or join group
          </button>
        </div>
      );
    }

    if (isGroup && !isGroupLeader) {
      return (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Group:{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {myGroup.name}
          </span>{' '}
          &mdash; Only your group leader ({myGroup.leader?.name}) can
          acknowledge this assignment.
        </p>
      );
    }

    return (
      <>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {isGroup
            ? `Submitting for ${myGroup.name} (as leader)`
            : 'Upload your work to OneDrive first, then confirm below.'}
        </span>
        <button
          type="button"
          onClick={() => setPendingAck(assignment)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          Yes, I have submitted
        </button>
      </>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'My Courses', to: '/student' },
            { label: course ? `${course.code} — ${course.title}` : 'Course' },
          ]}
        />

        {isLoading && <LoadingState message="Loading course..." />}

        {!isLoading && error && (
          <ErrorState message={error} onRetry={handleRetry} />
        )}

        {!isLoading && !error && course && (
          <>
            <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {course.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Semester {course.semester}
                    </span>
                    {course.professor?.name && (
                      <>
                        <span className="text-xs text-slate-400">&bull;</span>
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          {course.professor.name}
                        </span>
                      </>
                    )}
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

                <div className="shrink-0">
                  {myGroup ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                      {myGroup.name}
                      {isGroupLeader ? ' · Leader' : ' · Member'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('groups')}
                      className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-300"
                    >
                      No group yet — Join or create
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <ProgressBar
                  completed={submittedCount}
                  total={totalCount}
                  label={`${submittedCount} of ${totalCount} assignments acknowledged`}
                />
              </div>
            </header>

            <div
              role="tablist"
              aria-label="Course sections"
              className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm font-semibold dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'assignments'}
                onClick={() => setActiveTab('assignments')}
                className={`rounded-lg px-4 py-2 transition ${
                  activeTab === 'assignments'
                    ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Assignments ({assignments.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'groups'}
                onClick={() => setActiveTab('groups')}
                className={`rounded-lg px-4 py-2 transition ${
                  activeTab === 'groups'
                    ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Groups ({groups.length})
              </button>
            </div>

            {activeTab === 'assignments' ? (
              <div className="space-y-5">
                <FilterBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  typeFilter={typeFilter}
                  onTypeChange={setTypeFilter}
                  sortOrder={sortOrder}
                  onSortChange={setSortOrder}
                />

                {assignments.length === 0 && (
                  <EmptyState
                    title="No assignments posted yet"
                    description="Your professor has not published any assignments for this course yet."
                  />
                )}

                {assignments.length > 0 && visibleAssignments.length === 0 && (
                  <EmptyState
                    title="No matching assignments"
                    description="Try changing your search text or resetting the filters."
                  />
                )}

                {visibleAssignments.length > 0 && (
                  <div className="space-y-4">
                    {visibleAssignments.map((assignment) => (
                      <AssignmentCard
                        key={assignment._id}
                        assignment={assignment}
                        status={assignment.status}
                        actions={renderAssignmentFooter(assignment)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <GroupPanel
                groups={groups}
                currentUserId={currentUser._id}
                isBusy={isGroupBusy}
                onCreateGroup={handleCreateGroup}
                onJoinGroup={handleJoinGroup}
                onLeaveGroup={(group) => setPendingLeaveGroup(group)}
              />
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        isOpen={pendingAck !== null}
        title={
          pendingAck?.submissionType === 'group'
            ? 'Confirm group submission'
            : 'Confirm submission'
        }
        message={
          pendingAck
            ? pendingAck.submissionType === 'group'
              ? `Have you uploaded "${pendingAck.title}" to OneDrive for ${myGroup?.name}? Confirming will mark it acknowledged for every member of your group.`
              : `Have you uploaded your work for "${pendingAck.title}" to OneDrive? Confirming will record your acknowledgement timestamp.`
            : ''
        }
        confirmLabel="Confirm submission"
        cancelLabel="Cancel"
        isBusy={isAcknowledging}
        onConfirm={handleConfirmAcknowledge}
        onCancel={() => setPendingAck(null)}
      />

      <ConfirmDialog
        isOpen={pendingLeaveGroup !== null}
        title="Leave group"
        message={
          pendingLeaveGroup
            ? pendingLeaveGroup.members.length === 1
              ? `Are you sure you want to leave "${pendingLeaveGroup.name}"? Since you are the only member, the group will be deleted.`
              : pendingLeaveGroup.leader?._id === currentUser._id
              ? `Are you sure you want to leave "${pendingLeaveGroup.name}"? Leadership will automatically transfer to the next member.`
              : `Are you sure you want to leave "${pendingLeaveGroup.name}"? You can join another group or create a new one afterward.`
            : ''
        }
        confirmLabel="Leave group"
        variant="danger"
        isBusy={isGroupBusy}
        onConfirm={handleConfirmLeaveGroup}
        onCancel={() => setPendingLeaveGroup(null)}
      />
    </div>
  );
}
