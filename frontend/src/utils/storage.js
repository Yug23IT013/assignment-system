import { seedAssignments, seedSubmissions, seedUsers } from '../data/seedData.js';

// This is the ONLY file in the project that reads or writes localStorage.
// Every function is async with a short delay to simulate a real backend API,
// so pages naturally handle loading, success, and error states.
const DELAY_MS = 250;

const STORAGE_KEYS = {
  users: 'assignment_dashboard_users',
  assignments: 'assignment_dashboard_assignments',
  submissions: 'assignment_dashboard_submissions',
  sessionUserId: 'assignment_dashboard_session_user_id',
  darkMode: 'assignment_dashboard_dark_mode',
};

function delay(ms = DELAY_MS) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    throw new Error('Could not read saved data from browser storage.');
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Could not save changes to browser storage.');
  }
}

function ensureSeedData() {
  if (readJson(STORAGE_KEYS.users) === null) {
    writeJson(STORAGE_KEYS.users, seedUsers);
  }
  if (readJson(STORAGE_KEYS.assignments) === null) {
    writeJson(STORAGE_KEYS.assignments, seedAssignments);
  }
  if (readJson(STORAGE_KEYS.submissions) === null) {
    writeJson(STORAGE_KEYS.submissions, seedSubmissions);
  }
}

// --- Users & session ---

export async function getUsers() {
  await delay();
  ensureSeedData();
  return readJson(STORAGE_KEYS.users) || [];
}

export async function getSessionUser() {
  await delay(120);
  ensureSeedData();
  let savedUserId = null;
  try {
    savedUserId = localStorage.getItem(STORAGE_KEYS.sessionUserId);
  } catch {
    throw new Error('Could not read login session from browser storage.');
  }
  if (!savedUserId) return null;

  const users = readJson(STORAGE_KEYS.users) || [];
  return users.find((user) => user.id === savedUserId) || null;
}

export async function saveSessionUser(userId) {
  await delay(100);
  try {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.sessionUserId, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.sessionUserId);
    }
  } catch {
    throw new Error('Could not update login session in browser storage.');
  }
}

// --- Theme preference ---

export async function getDarkMode() {
  await delay(50);
  try {
    return localStorage.getItem(STORAGE_KEYS.darkMode) === 'true';
  } catch {
    return false;
  }
}

export async function saveDarkMode(isDark) {
  await delay(50);
  try {
    localStorage.setItem(STORAGE_KEYS.darkMode, String(isDark));
  } catch {
    // Theme persistence is non-critical; ignore storage quota errors.
  }
}

// --- Assignments ---

export async function getAssignments() {
  await delay();
  ensureSeedData();
  return readJson(STORAGE_KEYS.assignments) || [];
}

export async function getAssignmentById(id) {
  await delay();
  ensureSeedData();
  const assignments = readJson(STORAGE_KEYS.assignments) || [];
  return assignments.find((assignment) => assignment.id === id) || null;
}

export async function createAssignment(data) {
  await delay();
  ensureSeedData();
  const assignments = readJson(STORAGE_KEYS.assignments) || [];

  const newAssignment = {
    id: `asg-${Date.now()}`,
    title: data.title.trim(),
    description: data.description.trim(),
    dueDate: data.dueDate,
    driveLink: data.driveLink.trim(),
    createdBy: data.createdBy,
    assignedTo: [...data.assignedTo],
  };

  writeJson(STORAGE_KEYS.assignments, [newAssignment, ...assignments]);
  return newAssignment;
}

export async function updateAssignment(id, updates, actorId) {
  await delay();
  ensureSeedData();
  const assignments = readJson(STORAGE_KEYS.assignments) || [];
  const existing = assignments.find((assignment) => assignment.id === id);

  if (!existing) {
    throw new Error('Assignment not found.');
  }
  if (existing.createdBy !== actorId) {
    throw new Error('You can only edit your own assignments.');
  }

  const updatedAssignment = {
    ...existing,
    title: updates.title.trim(),
    description: updates.description.trim(),
    dueDate: updates.dueDate,
    driveLink: updates.driveLink.trim(),
    assignedTo: [...updates.assignedTo],
  };

  const nextAssignments = assignments.map((assignment) =>
    assignment.id === id ? updatedAssignment : assignment
  );
  writeJson(STORAGE_KEYS.assignments, nextAssignments);
  return updatedAssignment;
}

export async function deleteAssignment(id, actorId) {
  await delay();
  ensureSeedData();
  const assignments = readJson(STORAGE_KEYS.assignments) || [];
  const existing = assignments.find((assignment) => assignment.id === id);

  if (!existing) {
    throw new Error('Assignment not found.');
  }
  if (existing.createdBy !== actorId) {
    throw new Error('You can only delete your own assignments.');
  }

  const nextAssignments = assignments.filter((assignment) => assignment.id !== id);
  writeJson(STORAGE_KEYS.assignments, nextAssignments);

  // Clean up submissions belonging to the deleted assignment
  const submissions = readJson(STORAGE_KEYS.submissions) || [];
  const nextSubmissions = submissions.filter(
    (submission) => submission.assignmentId !== id
  );
  writeJson(STORAGE_KEYS.submissions, nextSubmissions);
}

// --- Submissions ---

export async function getSubmissions() {
  await delay();
  ensureSeedData();
  return readJson(STORAGE_KEYS.submissions) || [];
}

export async function submitAssignment(assignmentId, studentId) {
  await delay();
  ensureSeedData();
  const submissions = readJson(STORAGE_KEYS.submissions) || [];

  const alreadySubmitted = submissions.find(
    (submission) =>
      submission.assignmentId === assignmentId &&
      submission.studentId === studentId
  );
  if (alreadySubmitted) {
    return alreadySubmitted;
  }

  const newSubmission = {
    assignmentId,
    studentId,
    submittedAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.submissions, [...submissions, newSubmission]);
  return newSubmission;
}
