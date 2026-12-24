import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import AssignmentForm from '../components/AssignmentForm.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Navbar from '../components/Navbar.jsx';
import { ErrorState, LoadingState } from '../components/StateBanner.jsx';
import {
  createAssignment,
  fetchAssignmentById,
  fetchCourseById,
  updateAssignment,
} from '../utils/api.js';

export default function AssignmentFormPage() {
  const { courseId, assignmentId } = useParams();
  const isEditing = Boolean(assignmentId);
  const { showToast } = useContext(AppContext);
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [initialAssignment, setInitialAssignment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      try {
        const courseData = await fetchCourseById(courseId);
        if (cancelled) return;
        setCourse(courseData.course);

        if (isEditing) {
          const assignmentData = await fetchAssignmentById(assignmentId);
          if (cancelled) return;
          setInitialAssignment(assignmentData.assignment);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load assignment form.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();
    return () => {
      cancelled = true;
    };
  }, [courseId, assignmentId, isEditing]);

  async function handleSave(formValues) {
    setIsSaving(true);
    setSaveError('');
    try {
      if (isEditing) {
        await updateAssignment(assignmentId, formValues);
        showToast('Assignment updated successfully!', 'success');
      } else {
        await createAssignment(courseId, formValues);
        showToast('Assignment created successfully!', 'success');
      }
      navigate(`/professor/courses/${courseId}`);
    } catch (err) {
      setSaveError(err.message || 'Could not save assignment.');
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'My Courses', to: '/professor' },
            {
              label: course ? `${course.code}` : 'Course',
              to: `/professor/courses/${courseId}`,
            },
            { label: isEditing ? 'Edit Assignment' : 'New Assignment' },
          ]}
        />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isEditing ? 'Edit Assignment' : 'New Assignment'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isEditing
              ? 'Update details, deadline, OneDrive link, or submission type.'
              : 'Post a new individual or group assignment for this course.'}
          </p>
        </div>

        {isLoading && <LoadingState message="Loading assignment form..." />}

        {!isLoading && loadError && <ErrorState message={loadError} />}

        {!isLoading && !loadError && (
          <AssignmentForm
            initialValues={initialAssignment}
            submitLabel={isEditing ? 'Save Changes' : 'Create Assignment'}
            cancelTo={`/professor/courses/${courseId}`}
            isSaving={isSaving}
            serverError={saveError}
            onSubmit={handleSave}
          />
        )}
      </main>
    </div>
  );
}
