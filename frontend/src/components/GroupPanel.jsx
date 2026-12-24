import { useState } from 'react';
import { EmptyState } from './StateBanner.jsx';

export default function GroupPanel({
  groups,
  currentUserId,
  isBusy,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
}) {
  const [groupName, setGroupName] = useState('');
  const [nameError, setNameError] = useState('');

  const myGroup = groups.find((group) =>
    group.members.some((member) => member._id === currentUserId)
  );
  const otherGroups = groups.filter(
    (group) => !myGroup || group._id !== myGroup._id
  );

  async function handleCreateSubmit(event) {
    event.preventDefault();
    const trimmed = groupName.trim();
    if (trimmed.length < 2) {
      setNameError('Group name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 60) {
      setNameError('Group name must be 60 characters or fewer.');
      return;
    }
    setNameError('');
    const succeeded = await onCreateGroup(trimmed);
    if (succeeded) {
      setGroupName('');
    }
  }

  return (
    <div className="space-y-6">
      {myGroup ? (
        <section className="rounded-2xl border border-violet-200 bg-violet-50/40 p-6 dark:border-violet-900/70 dark:bg-violet-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                Your Group
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
                {myGroup.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {myGroup.leader?._id === currentUserId ? (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  You are the Leader
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Leader: {myGroup.leader?.name}
                </span>
              )}

              {onLeaveGroup && !myGroup.hasSubmission && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onLeaveGroup(myGroup)}
                  className="rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900/70 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                >
                  Leave group
                </button>
              )}
            </div>
          </div>

          {myGroup.hasSubmission && (
            <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              This group has already acknowledged an assignment, so members can
              no longer leave.
            </p>
          )}

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {myGroup.leader?._id === currentUserId
              ? 'As the group leader, you can acknowledge group assignments on behalf of everyone below.'
              : `Only ${myGroup.leader?.name} (group leader) can acknowledge group assignments for your team.`}
          </p>

          <div className="mt-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Members ({myGroup.members.length})
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {myGroup.members.map((member) => {
                const isLeader = myGroup.leader?._id === member._id;
                const isMe = member._id === currentUserId;
                return (
                  <li
                    key={member._id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {member.name}
                        {isMe ? ' (You)' : ''}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {member.email}
                      </p>
                    </div>
                    {isLeader && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Leader
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Create a new group
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            You will automatically become the group leader and classmates can
            join your group below.
          </p>

          <form
            onSubmit={handleCreateSubmit}
            noValidate
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
          >
            <div className="flex-1">
              <label htmlFor="new-group-name" className="sr-only">
                Group name
              </label>
              <input
                id="new-group-name"
                type="text"
                maxLength={60}
                value={groupName}
                onChange={(event) => {
                  setGroupName(event.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="e.g. Team Nova"
                aria-invalid={Boolean(nameError)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {nameError && (
                <p
                  role="alert"
                  className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                >
                  {nameError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="shrink-0 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {isBusy ? 'Creating...' : 'Create group'}
            </button>
          </form>
        </section>
      )}

      <section aria-labelledby="other-groups-heading" className="space-y-3">
        <h2
          id="other-groups-heading"
          className="text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          {myGroup ? 'Other groups in this course' : 'Join an existing group'}
        </h2>

        {otherGroups.length === 0 ? (
          <EmptyState
            title={
              myGroup
                ? 'No other groups yet'
                : 'No groups created in this course yet'
            }
            description={
              myGroup
                ? 'Other students can create new groups or join yours.'
                : 'Be the first to create a group above and invite your classmates.'
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {otherGroups.map((group) => (
              <article
                key={group._id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {group.name}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {group.members.length} member
                    {group.members.length === 1 ? '' : 's'}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Leader:{' '}
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {group.leader?.name}
                  </span>
                </p>

                <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                  {group.members.map((member) => (
                    <li
                      key={member._id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span>{member.name}</span>
                      {group.leader?._id === member._id && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Leader
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                {!myGroup && (
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onJoinGroup(group._id, group.name)}
                      className="w-full rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-950"
                    >
                      Join group
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
