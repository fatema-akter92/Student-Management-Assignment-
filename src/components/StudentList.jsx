const AVATAR_COLORS = [
  "#4f46e5",
  "#0891b2",
  "#059669",
  "#d97706",
  "#db2777",
  "#7c3aed",
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/**
 * Responsive table/card list displaying students with Edit and Delete actions.
 */
export default function StudentList({
  students,
  totalCount,
  hasActiveFilters,
  editingId,
  onEdit,
  onDelete,
  onResetFilters,
  onLoadSample,
}) {
  if (totalCount === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <p>No students added yet</p>
        <span>Use the form on the left to add a student, or load sample data to explore.</span>
        <button type="button" className="btn btn-secondary empty-cta" onClick={onLoadSample}>
          Load Sample Students
        </button>
      </div>
    );
  }

  if (students.length === 0 && hasActiveFilters) {
    return (
      <div className="empty-state">
        <p>No matching students found</p>
        <span>Try adjusting your search query or department filter.</span>
        <button type="button" className="btn btn-secondary empty-cta" onClick={onResetFilters}>
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr
              key={student.id}
              className={editingId === student.id ? "row-editing" : ""}
            >
              <td data-label="Student" className="cell-student">
                <span
                  className="avatar"
                  style={{ backgroundColor: getAvatarColor(student.name) }}
                  aria-hidden="true"
                >
                  {getInitials(student.name)}
                </span>
                <span className="cell-name">{student.name}</span>
              </td>
              <td data-label="Email">
                <a className="cell-link" href={`mailto:${student.email}`}>
                  {student.email}
                </a>
              </td>
              <td data-label="Phone">
                <a className="cell-link" href={`tel:${student.phone}`}>
                  {student.phone}
                </a>
              </td>
              <td data-label="Department">
                <span className="dept-badge">{student.department}</span>
              </td>
              <td data-label="Actions" className="actions-cell">
                <button
                  type="button"
                  className="btn btn-edit"
                  onClick={() => onEdit(student)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-delete"
                  onClick={() => onDelete(student)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
