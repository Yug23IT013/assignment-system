import { createContext, useEffect, useState } from 'react';
import {
  getDarkMode,
  getSessionUser,
  saveDarkMode,
  saveSessionUser,
} from '../utils/storage.js';

// Single React Context for global app state: auth session and dark mode.
export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  async function loadInitialSession() {
    setIsAuthLoading(true);
    setAuthError('');
    try {
      const [savedUser, savedDarkMode] = await Promise.all([
        getSessionUser(),
        getDarkMode(),
      ]);
      setCurrentUser(savedUser);
      setDarkMode(savedDarkMode);
    } catch (error) {
      setAuthError(error.message || 'Could not load your saved session.');
    } finally {
      setIsAuthLoading(false);
    }
  }

  useEffect(() => {
    loadInitialSession();
  }, []);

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
    retrySession: loadInitialSession,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
