/**
 * Search, department filter, and sort controls for the student list.
 */
export default function SearchBar({
  searchQuery,
  onSearchChange,
  departments,
  selectedDepartment,
  onDepartmentChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="toolbar-controls">
      <div className="search-bar">
        <label htmlFor="search-students" className="sr-only">
          Search students by name
        </label>
        <span className="search-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          id="search-students"
          type="search"
          className="search-input"
          placeholder="Search students by name..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>

      <div className="filter-group">
        <label htmlFor="department-filter" className="sr-only">
          Filter by department
        </label>
        <select
          id="department-filter"
          className="select-input"
          value={selectedDepartment}
          onChange={(e) => onDepartmentChange(e.target.value)}
        >
          <option value="all">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <label htmlFor="sort-students" className="sr-only">
          Sort students
        </label>
        <select
          id="sort-students"
          className="select-input"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="dept-asc">Department (A–Z)</option>
        </select>
      </div>
    </div>
  );
}
