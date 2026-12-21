// Pure helper functions for assignment dates, status, filtering, and validation.

// An assignment counts as overdue after the end of its due date (local time).
export function isOverdue(dueDate, isComplete) {
  if (isComplete || !dueDate) return false;
  const endOfDueDate = new Date(`${dueDate}T23:59:59`);
  return endOfDueDate < new Date();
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
  if (Number.isNaN(parsed.getTime())) return isoString;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function filterAndSortAssignments(items, searchQuery, statusFilter, sortOrder) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = items.filter((item) => {
    const matchesSearch =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return [...filtered].sort((a, b) => {
    const timeA = new Date(`${a.dueDate}T00:00:00`).getTime();
    const timeB = new Date(`${b.dueDate}T00:00:00`).getTime();
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });
}
