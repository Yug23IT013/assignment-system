import { getStoredToken } from './clientPrefs.js';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the server. Make sure the backend is running and try again.'
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

// --- Auth ---

export function loginRequest(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerRequest({ name, email, password, role }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  });
}

export function fetchMe() {
  return request('/auth/me');
}

export function fetchAvailableSemesters() {
  return request('/auth/semesters');
}

export function selectStudentSemester(semester) {
  return request('/auth/semester', {
    method: 'PATCH',
    body: JSON.stringify({ semester }),
  });
}

// --- Courses ---

export function fetchCourses() {
  return request('/courses');
}

export function fetchCourseById(courseId) {
  return request(`/courses/${courseId}`);
}

export function createCourse(courseData) {
  return request('/courses', {
    method: 'POST',
    body: JSON.stringify(courseData),
  });
}

// --- Assignments ---

export function fetchCourseAssignments(courseId) {
  return request(`/courses/${courseId}/assignments`);
}

export function createAssignment(courseId, assignmentData) {
  return request(`/courses/${courseId}/assignments`, {
    method: 'POST',
    body: JSON.stringify(assignmentData),
  });
}

export function fetchAssignmentById(assignmentId) {
  return request(`/assignments/${assignmentId}`);
}

export function updateAssignment(assignmentId, assignmentData) {
  return request(`/assignments/${assignmentId}`, {
    method: 'PUT',
    body: JSON.stringify(assignmentData),
  });
}

export function deleteAssignment(assignmentId) {
  return request(`/assignments/${assignmentId}`, {
    method: 'DELETE',
  });
}

export function fetchAssignmentTracking(assignmentId) {
  return request(`/assignments/${assignmentId}/tracking`);
}

// --- Groups ---

export function fetchCourseGroups(courseId) {
  return request(`/courses/${courseId}/groups`);
}

export function createGroup(courseId, name) {
  return request(`/courses/${courseId}/groups`, {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function joinGroup(groupId) {
  return request(`/groups/${groupId}/join`, {
    method: 'POST',
  });
}

export function leaveGroup(groupId) {
  return request(`/groups/${groupId}/leave`, {
    method: 'POST',
  });
}

// --- Submissions / Acknowledgements ---

export function acknowledgeAssignment(assignmentId) {
  return request(`/assignments/${assignmentId}/acknowledge`, {
    method: 'POST',
  });
}
