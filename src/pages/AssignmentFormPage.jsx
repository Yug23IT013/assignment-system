import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import AssignmentForm from '../components/AssignmentForm.jsx';
import Navbar from '../components/Navbar.jsx';
import { ErrorState, LoadingState } from '../components/StateBanner.jsx';
import {
  createAssignment,
  getAssignmentById,
  getUsers,
  updateAssignment,
} from '../utils/storage.js';

export default function AssignmentFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { currentUser } = useContext(AppContext);
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [initialAssignment, setInitialAssignment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      try {
        const allUsers = await getUsers();
        if (cancelled) return;
        setStudents(allUsers.filter((user) => user.role === 'student'));

        if (isEditing) {
          const assignment = await getAssignmentById(id);
          if (cancelled) return;
          if (!assignment) {
            setLoadError('Assignment not found.');
          } else if (assignment.createdBy !== currentUser.id) {
            setLoadError('You can only edit your own assignments.');
          } else {
            setInitialAssignment(assignment);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load form data.');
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
  }, [id, isEditing, currentUser.id]);

  async function handleSave(formValues) {
    setIsSaving(true);
    setSaveError('');
    try {
      if (isEditing) {
        await updateAssignment(id, formValues, currentUser.id);
      } else {
        await createAssignment({
          ...formValues,
          createdBy: currentUser.id,
        });
      }
      navigate('/professor');
    } catch (err) {
      setSaveError(err.message || 'Could not save assignment.');
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            to="/professor"
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            &larr; Back to dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isEditing ? 'Edit Assignment' : 'New Assignment'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isEditing
              ? 'Update details, deadline, or assigned students.'
              : 'Fill out the details and choose who should receive this assignment.'}
          </p>
        </div>

        {isLoading && <LoadingState message="Loading assignment form..." />}

        {!isLoading && loadError && (
          <ErrorState message={loadError} />
        )}

        {!isLoading && !loadError && (
          <AssignmentForm
            students={students}
            initialValues={initialAssignment}
            submitLabel={isEditing ? 'Save Changes' : 'Create Assignment'}
            isSaving={isSaving}
            serverError={saveError}
            onSubmit={handleSave}
          />
        )}
      </main>
    </div>
  );
}
