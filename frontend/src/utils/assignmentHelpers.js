// Pure helper functions for assignment deadlines, formatting, filtering, and validation.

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
    const timeA = new Date(a.deadline || 0).getTime();
    const timeB = new Date(b.deadline || 0).getTime();
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });
}

const SEASON_ORDER = {
  winter: 1,
  spring: 2,
  summer: 3,
  fall: 4,
  autumn: 4,
};

function semesterSortKey(semester) {
  const match = String(semester || '')
    .trim()
    .match(/^(winter|spring|summer|fall|autumn)\s+(\d{4})$/i);
  if (!match) return null;
  const seasonRank = SEASON_ORDER[match[1].toLowerCase()] || 0;
  const year = Number(match[2]);
  return year * 10 + seasonRank;
}

// Returns the latest semester found in a list of courses (e.g. "Fall 2026").
export function getCurrentSemester(courses = []) {
  const uniqueSemesters = [
    ...new Set(courses.map((course) => course.semester).filter(Boolean)),
  ];
  if (uniqueSemesters.length === 0) return '';

  return [...uniqueSemesters].sort((a, b) => {
    const keyA = semesterSortKey(a);
    const keyB = semesterSortKey(b);
    if (keyA !== null && keyB !== null) return keyB - keyA;
    if (keyA !== null) return -1;
    if (keyB !== null) return 1;
    return b.localeCompare(a);
  })[0];
}
