export default function FilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onSortChange,
  typeFilter = 'all',
  onTypeChange,
  statusLabels,
}) {
  const showTypeFilter = typeof onTypeChange === 'function';
  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    sortOrder !== 'asc' ||
    (showTypeFilter && typeFilter !== 'all');

  function handleClear() {
    onSearchChange('');
    onStatusChange('all');
    onSortChange('asc');
    if (showTypeFilter) onTypeChange('all');
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div
          className={
            showTypeFilter
              ? 'sm:col-span-2 lg:col-span-4'
              : 'sm:col-span-2 lg:col-span-6'
          }
        >
          <label
            htmlFor="assignment-search"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Search assignments
          </label>
          <input
            id="assignment-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by title or description..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className={showTypeFilter ? 'lg:col-span-3' : 'lg:col-span-3'}>
          <label
            htmlFor="status-filter"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All statuses</option>
            <option value="pending">{statusLabels?.pending || 'Pending'}</option>
            <option value="submitted">
              {statusLabels?.submitted || 'Submitted'}
            </option>
            <option value="overdue">{statusLabels?.overdue || 'Overdue'}</option>
          </select>
        </div>

        {showTypeFilter && (
          <div className="lg:col-span-2">
            <label
              htmlFor="type-filter"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Type
            </label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={(event) => onTypeChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All types</option>
              <option value="individual">Individual</option>
              <option value="group">Group</option>
            </select>
          </div>
        )}

        <div className="lg:col-span-3">
          <label
            htmlFor="due-date-sort"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Sort by deadline
          </label>
          <select
            id="due-date-sort"
            value={sortOrder}
            onChange={(event) => onSortChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="asc">Earliest deadline first</option>
            <option value="desc">Latest deadline first</option>
          </select>
        </div>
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
