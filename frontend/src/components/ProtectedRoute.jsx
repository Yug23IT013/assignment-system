import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import { ErrorState, LoadingState } from './StateBanner.jsx';

export default function ProtectedRoute({ allowedRole, children }) {
  const { currentUser, isAuthLoading, authError, retrySession } =
    useContext(AppContext);

  if (isAuthLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <LoadingState message="Checking your session..." />
      </div>
    );
  }

  if (authError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <ErrorState message={authError} onRetry={retrySession} />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    const redirectPath =
      currentUser.role === 'professor' ? '/professor' : '/student';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
