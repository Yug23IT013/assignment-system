export default function CourseFilterBar({
  searchQuery,
  onSearchChange,
  semesterFilter = 'all',
  onSemesterChange,
  semesters = [],
  showSemesterFilter = true,
  defaultSemester = 'all',
  currentSemester = '',
}) {
  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    (showSemesterFilter && semesterFilter !== defaultSemester);

  function handleClear() {
    onSearchChange('');
    if (showSemesterFilter && onSemesterChange) {
      onSemesterChange(defaultSemester);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className={showSemesterFilter ? 'sm:col-span-8' : 'sm:col-span-12'}>
          <label
            htmlFor="course-search"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Search courses
          </label>
          <input
            id="course-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by course code, title, or professor..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {showSemesterFilter && (
          <div className="sm:col-span-4">
            <label
              htmlFor="semester-filter"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Semester
            </label>
            <select
              id="semester-filter"
              value={semesterFilter}
              onChange={(event) => onSemesterChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All semesters</option>
              {semesters.map((semester) => (
                <option key={semester} value={String(semester)}>
                  Semester {semester}
                  {currentSemester && String(semester) === String(currentSemester)
                    ? ' (Current)'
                    : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {hasActiveFilter && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
