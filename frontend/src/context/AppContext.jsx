import { createContext, useEffect, useState } from 'react';
import { fetchMe, loginRequest, registerRequest } from '../utils/api.js';
import {
  getStoredDarkMode,
  getStoredToken,
  saveStoredDarkMode,
  saveStoredToken,
} from '../utils/clientPrefs.js';

// Single React Context for global app state: JWT auth session, dark mode, and toasts.
// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [darkMode, setDarkMode] = useState(() => getStoredDarkMode());
  const [toasts, setToasts] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) {
          setCurrentUser(null);
          setAuthError('');
          setIsAuthLoading(false);
        }
        return;
      }

      try {
        const data = await fetchMe();
        if (!cancelled) {
          setCurrentUser(data.user);
          setAuthError('');
        }
      } catch (error) {
        if (!cancelled) {
          // Clear expired or invalid tokens immediately
          if (error.status === 401) {
            saveStoredToken(null);
            setCurrentUser(null);
            setAuthError('');
          } else {
            setAuthError(error.message || 'Could not verify your session.');
          }
        }
      } finally {
        if (!cancelled) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Apply or remove the .dark class on <html> whenever darkMode changes.
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  function dismissToast(id) {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }

  function showToast(message, type = 'success') {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3500);
  }

  function retrySession() {
    setIsAuthLoading(true);
    setAuthError('');
    setReloadKey((count) => count + 1);
  }

  async function login(email, password) {
    setAuthError('');
    const data = await loginRequest(email, password);
    saveStoredToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  }

  async function register(payload) {
    setAuthError('');
    const data = await registerRequest(payload);
    saveStoredToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  }

  function logout() {
    saveStoredToken(null);
    setCurrentUser(null);
    setAuthError('');
    showToast('You have been logged out.', 'info');
  }

  function updateCurrentUser(nextUser) {
    setCurrentUser(nextUser);
  }

  function toggleDarkMode() {
    const nextValue = !darkMode;
    setDarkMode(nextValue);
    saveStoredDarkMode(nextValue);
  }

  const value = {
    currentUser,
    isAuthLoading,
    authError,
    darkMode,
    toasts,
    login,
    register,
    logout,
    updateCurrentUser,
    toggleDarkMode,
    retrySession,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
