import { useEffect, useState } from "react";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  department: "",
};

const DEPARTMENTS = [
  "Computer Science",
  "Software Engineering",
  "Electrical Engineering",
  "Business Administration",
  "Mathematics",
  "Physics",
  "English",
];

/**
 * Form for adding a new student or editing an existing student.
 */
export default function StudentForm({ editingStudent, onSave, onCancelEdit }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        name: editingStudent.name,
        email: editingStudent.email,
        phone: editingStudent.phone,
        department: editingStudent.department,
      });
      setErrors({});
    } else {
      setFormData(EMPTY_FORM);
      setErrors({});
    }
  }, [editingStudent]);

  const validate = () => {
    const nextErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const department = formData.department.trim();

    if (!name) {
      nextErrors.name = "Student name is required.";
    }
    if (!email) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!phone) {
      nextErrors.phone = "Phone number is required.";
    } else if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (!department) {
      nextErrors.department = "Department is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSave({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
    });

    if (!editingStudent) {
      setFormData(EMPTY_FORM);
    }
  };

  return (
    <section className="card form-card" aria-labelledby="form-heading">
      <div className="card-header">
        <h2 id="form-heading">
          {editingStudent ? "Edit Student" : "Add New Student"}
        </h2>
        <p className="card-subtitle">
          {editingStudent
            ? "Update the selected student's details below."
            : "Fill in the details below to add a student."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="student-form">
        <div className="form-group">
          <label htmlFor="student-name">Student Name</label>
          <input
            id="student-name"
            name="name"
            type="text"
            placeholder="e.g. Ayesha Rahman"
            value={formData.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="student-email">Email</label>
          <input
            id="student-email"
            name="email"
            type="email"
            placeholder="e.g. ayesha@example.com"
            value={formData.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="student-phone">Phone Number</label>
          <input
            id="student-phone"
            name="phone"
            type="tel"
            placeholder="e.g. +880 1712-345678"
            value={formData.phone}
            onChange={handleChange}
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="student-department">Department</label>
          <input
            id="student-department"
            name="department"
            type="text"
            list="department-options"
            placeholder="e.g. Computer Science"
            value={formData.department}
            onChange={handleChange}
            aria-invalid={Boolean(errors.department)}
          />
          <datalist id="department-options">
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
          {errors.department && (
            <span className="error-text">{errors.department}</span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingStudent ? "Update Student" : "Submit"}
          </button>
          {editingStudent && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
