import { useContext } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppContext } from './context/AppContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { LoadingState } from './components/StateBanner.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import AssignmentDetailPage from './pages/AssignmentDetailPage.jsx';
import AssignmentFormPage from './pages/AssignmentFormPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfessorCoursePage from './pages/ProfessorCoursePage.jsx';
import ProfessorDashboard from './pages/ProfessorDashboard.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import StudentCoursePage from './pages/StudentCoursePage.jsx';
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

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Student routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses/:courseId"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentCoursePage />
            </ProtectedRoute>
          }
        />

        {/* Professor routes */}
        <Route
          path="/professor"
          element={
            <ProtectedRoute allowedRole="professor">
              <ProfessorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/courses/:courseId"
          element={
            <ProtectedRoute allowedRole="professor">
              <ProfessorCoursePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/courses/:courseId/assignments/new"
          element={
            <ProtectedRoute allowedRole="professor">
              <AssignmentFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/courses/:courseId/assignments/:assignmentId/edit"
          element={
            <ProtectedRoute allowedRole="professor">
              <AssignmentFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/courses/:courseId/assignments/:assignmentId"
          element={
            <ProtectedRoute allowedRole="professor">
              <AssignmentDetailPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}
