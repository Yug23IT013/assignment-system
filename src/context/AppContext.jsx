import { createContext, useEffect, useState } from 'react';
import {
  getDarkMode,
  getSessionUser,
  saveDarkMode,
  saveSessionUser,
} from '../utils/storage.js';

// Single React Context for global app state: auth session and dark mode.
// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialSession() {
      try {
        const [savedUser, savedDarkMode] = await Promise.all([
          getSessionUser(),
          getDarkMode(),
        ]);
        if (!cancelled) {
          setCurrentUser(savedUser);
          setDarkMode(savedDarkMode);
          setAuthError('');
        }
      } catch (error) {
        if (!cancelled) {
          setAuthError(error.message || 'Could not load your saved session.');
        }
      } finally {
        if (!cancelled) {
          setIsAuthLoading(false);
        }
      }
    }

    loadInitialSession();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retrySession() {
    setIsAuthLoading(true);
    setAuthError('');
    setReloadKey((count) => count + 1);
  }

  // Apply or remove the .dark class on <html> whenever darkMode changes.
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  async function login(user) {
    setAuthError('');
    await saveSessionUser(user.id);
    setCurrentUser(user);
  }

  async function logout() {
    setAuthError('');
    await saveSessionUser(null);
    setCurrentUser(null);
  }

  async function toggleDarkMode() {
    const nextValue = !darkMode;
    setDarkMode(nextValue);
    await saveDarkMode(nextValue);
  }

  const value = {
    currentUser,
    isAuthLoading,
    authError,
    darkMode,
    login,
    logout,
    toggleDarkMode,
    retrySession,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
