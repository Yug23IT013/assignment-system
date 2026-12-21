import { useContext } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppContext } from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { LoadingState } from './components/StateBanner.jsx';
import AssignmentFormPage from './pages/AssignmentFormPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfessorDashboard from './pages/ProfessorDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';

function HomeRedirect() {
  const { currentUser, isAuthLoading } = useContext(AppContext);

  if (isAuthLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <LoadingState message="Loading dashboard..." />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={currentUser.role === 'professor' ? '/professor' : '/student'}
      replace
    />
  );
}

function DetailPlaceholder() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold">Assignment Submissions</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Coming up next.
        </p>
      </main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/professor"
        element={
          <ProtectedRoute allowedRole="professor">
            <ProfessorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assignments/new"
        element={
          <ProtectedRoute allowedRole="professor">
            <AssignmentFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assignments/:id/edit"
        element={
          <ProtectedRoute allowedRole="professor">
            <AssignmentFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assignments/:id"
        element={
          <ProtectedRoute allowedRole="professor">
            <DetailPlaceholder />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
