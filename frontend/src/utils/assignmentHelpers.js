// Pure helper functions for assignment deadlines, status, formatting, filtering, and validation.

// Legacy end-of-day check kept for Round 1 compatibility until Step 8 cleanup.
export function isOverdue(dueDate, isComplete) {
  if (isComplete || !dueDate) return false;
  const endOfDueDate = new Date(`${dueDate}T23:59:59`);
  return endOfDueDate < new Date();
}

// Round 2 exact date+time overdue check.
export function isOverdueDeadline(deadline, isComplete) {
  if (isComplete || !deadline) return false;
  return new Date(deadline) < new Date();
}

export function getStudentStatus(dueDate, submission) {
  if (submission) return 'submitted';
  if (isOverdue(dueDate, false)) return 'overdue';
  return 'pending';
}

export function getProfessorStatus(dueDate, submittedCount, totalCount) {
  if (totalCount > 0 && submittedCount >= totalCount) return 'submitted';
  if (isOverdue(dueDate, false)) return 'overdue';
  return 'pending';
}

export function findSubmission(submissions, assignmentId, studentId) {
  return (
    submissions.find(
      (item) =>
        item.assignmentId === assignmentId && item.studentId === studentId
    ) || null
  );
}

export function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return String(isoString);
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Converts an ISO date string into YYYY-MM-DDTHH:mm (local time) for <input type="datetime-local">.
export function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function filterAndSortAssignments(
  items,
  searchQuery = '',
  statusFilter = 'all',
  sortOrder = 'asc',
  typeFilter = 'all'
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = items.filter((item) => {
    const matchesSearch =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;

    const matchesType =
      typeFilter === 'all' || item.submissionType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return [...filtered].sort((a, b) => {
    const rawA = a.deadline || (a.dueDate ? `${a.dueDate}T00:00:00` : 0);
    const rawB = b.deadline || (b.dueDate ? `${b.dueDate}T00:00:00` : 0);
    const timeA = new Date(rawA).getTime();
    const timeB = new Date(rawB).getTime();
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });
}
