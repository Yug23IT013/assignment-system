// Only browser-local preferences live here: the JWT session token and dark mode.
// All application data (users, courses, assignments, groups, submissions)
// lives in MongoDB and is accessed through src/utils/api.js.
const TOKEN_KEY = 'assignment_dashboard_token';
const DARK_MODE_KEY = 'assignment_dashboard_dark_mode';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function getStoredDarkMode() {
  try {
    return localStorage.getItem(DARK_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveStoredDarkMode(isDark) {
  try {
    localStorage.setItem(DARK_MODE_KEY, String(Boolean(isDark)));
  } catch {
    // Non-critical preference.
  }
}
