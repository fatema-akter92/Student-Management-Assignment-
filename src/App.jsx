import { useEffect, useMemo, useState } from "react";
import StudentForm from "./components/StudentForm.jsx";
import SearchBar from "./components/SearchBar.jsx";
import StudentList from "./components/StudentList.jsx";

const STORAGE_KEY = "student_management_students";
const THEME_KEY = "student_management_theme";

const SAMPLE_STUDENTS = [
  {
    id: "sample-1",
    name: "Ayesha Rahman",
    email: "ayesha.rahman@university.edu",
    phone: "+880 1712-345678",
    department: "Computer Science",
  },
  {
    id: "sample-2",
    name: "Tariq Mahmud",
    email: "tariq.mahmud@university.edu",
    phone: "+880 1819-654321",
    department: "Electrical Engineering",
  },
  {
    id: "sample-3",
    name: "Nadia Islam",
    email: "nadia.islam@university.edu",
    phone: "+880 1911-223344",
    department: "Business Administration",
  },
  {
    id: "sample-4",
    name: "Farhan Ahmed",
    email: "farhan.ahmed@university.edu",
    phone: "+880 1615-998877",
    department: "Software Engineering",
  },
];

function loadInitialStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage errors
  }
  return "light";
}

function escapeCsvField(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const [students, setStudents] = useState(loadInitialStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [editingId, setEditingId] = useState(null);
  const [theme, setTheme] = useState(loadInitialTheme);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [students]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = "info") => {
    setToast({ message, type, id: Date.now() });
  };

  const editingStudent = useMemo(
    () => students.find((s) => s.id === editingId) || null,
    [students, editingId]
  );

  const departments = useMemo(() => {
    const unique = new Set(students.map((s) => s.department.trim()).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = students.filter((student) => {
      const matchesName = !query || student.name.toLowerCase().includes(query);
      const matchesDept =
        selectedDepartment === "all" || student.department === selectedDepartment;
      return matchesName && matchesDept;
    });

    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "name-desc") {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sortBy === "dept-asc") {
      return [...list].sort((a, b) => a.department.localeCompare(b.department));
    }
    return list;
  }, [students, searchQuery, selectedDepartment, sortBy]);

  const handleSaveStudent = (data) => {
    if (editingId) {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === editingId ? { ...student, ...data } : student
        )
      );
      setEditingId(null);
      showToast(`Updated ${data.name}`, "success");
      return;
    }

    const newStudent = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...data,
    };
    setStudents((prev) => [newStudent, ...prev]);
    showToast(`Added ${data.name}`, "success");
  };

  const handleDeleteStudent = (student) => {
    setStudents((prev) => prev.filter((item) => item.id !== student.id));
    if (editingId === student.id) {
      setEditingId(null);
    }
    showToast(`Removed ${student.name}`, "danger");
  };

  const handleStartEdit = (student) => {
    setEditingId(student.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleLoadSample = () => {
    setStudents((prev) => {
      const existingEmails = new Set(prev.map((s) => s.email.toLowerCase()));
      const additions = SAMPLE_STUDENTS.filter(
        (s) => !existingEmails.has(s.email.toLowerCase())
      ).map((s) => ({
        ...s,
        id: `${s.id}-${Date.now()}`,
      }));
      return [...additions, ...prev];
    });
    showToast("Sample students loaded", "success");
  };

  const handleExportCsv = () => {
    if (filteredStudents.length === 0) return;
    const headers = ["Name", "Email", "Phone", "Department"];
    const rows = filteredStudents.map((s) =>
      [s.name, s.email, s.phone, s.department].map(escapeCsvField).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "students.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Exported students.csv", "success");
  };

  const handleClearAll = () => {
    if (students.length === 0) return;
    setStudents([]);
    setEditingId(null);
    setSearchQuery("");
    setSelectedDepartment("all");
    showToast("Cleared all student records", "danger");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedDepartment("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedDepartment !== "all";

  return (
    <div className="app-shell">
      <header className="hero-header">
        <div className="hero-content">
          <div className="brand-row">
            <span className="brand-badge" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </span>
            <div>
              <h1>Student Management App</h1>
              <p className="app-subtitle">
                Organize, search, filter, and manage student records in one place.
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-surface"
              onClick={handleExportCsv}
              disabled={filteredStudents.length === 0}
              title="Export visible students as CSV"
            >
              Export CSV
            </button>
            {students.length > 0 && (
              <button
                type="button"
                className="btn btn-surface btn-surface-danger"
                onClick={handleClearAll}
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </div>

        <div className="stats-grid" aria-live="polite">
          <div className="stat-card">
            <span className="stat-label">Total Students</span>
            <strong className="stat-value">{students.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Departments</span>
            <strong className="stat-value">{departments.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Showing</span>
            <strong className="stat-value">{filteredStudents.length}</strong>
          </div>
        </div>
      </header>

      <main className="main-grid">
        <StudentForm
          editingStudent={editingStudent}
          onSave={handleSaveStudent}
          onCancelEdit={handleCancelEdit}
        />

        <section className="card list-card" aria-labelledby="list-heading">
          <div className="list-header">
            <div>
              <h2 id="list-heading">Student Directory</h2>
              <p className="card-subtitle">
                {hasActiveFilters
                  ? `Showing ${filteredStudents.length} of ${students.length} students`
                  : `${students.length} ${
                      students.length === 1 ? "student" : "students"
                    } registered`}
              </p>
            </div>
          </div>

          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            departments={departments}
            selectedDepartment={selectedDepartment}
            onDepartmentChange={setSelectedDepartment}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          <StudentList
            students={filteredStudents}
            totalCount={students.length}
            hasActiveFilters={hasActiveFilters}
            editingId={editingId}
            onEdit={handleStartEdit}
            onDelete={handleDeleteStudent}
            onResetFilters={handleResetFilters}
            onLoadSample={handleLoadSample}
          />
        </section>
      </main>

      {toast && (
        <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
