import React, { useState } from 'react';
import toast from 'react-hot-toast';
import styles from './ClassroomAllocationPage.module.css';

interface ClassroomAllocation {
  _id: string;
  classroomName: string;
  classroomNumber: string;
  capacity: number;
  department: string;
  semester: number;
  branch: string;
  isActive: boolean;
}

const DEMO_ALLOCATIONS: ClassroomAllocation[] = [
  { _id: '1', classroomName: 'CSE Lab A', classroomNumber: 'LAB-A', capacity: 50, department: 'CSE', semester: 5, branch: 'A', isActive: true },
  { _id: '2', classroomName: 'CSE Lab B', classroomNumber: 'LAB-B', capacity: 45, department: 'CSE', semester: 5, branch: 'B', isActive: true },
  { _id: '3', classroomName: 'Lecture Hall 1', classroomNumber: 'LECT-A', capacity: 60, department: 'CSE', semester: 5, branch: 'A', isActive: true },
  { _id: '4', classroomName: 'ECE Lab', classroomNumber: 'LAB-C', capacity: 40, department: 'ECE', semester: 3, branch: 'A', isActive: true },
  { _id: '5', classroomName: 'Lecture Hall 2', classroomNumber: 'LECT-B', capacity: 65, department: 'CSE', semester: 5, branch: 'B', isActive: false },
];

export default function ClassroomAllocationPage() {
  const [allocations, setAllocations] = useState<ClassroomAllocation[]>(DEMO_ALLOCATIONS);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    classroomName: '',
    classroomNumber: '',
    capacity: '',
    department: '',
    semester: '',
    branch: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.classroomName ||
      !formData.classroomNumber ||
      !formData.capacity ||
      !formData.department ||
      !formData.semester ||
      !formData.branch
    ) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600));

    if (editingId) {
      setAllocations(prev =>
        prev.map(a =>
          a._id === editingId
            ? {
                ...a,
                classroomName: formData.classroomName,
                classroomNumber: formData.classroomNumber,
                capacity: parseInt(formData.capacity),
                department: formData.department,
                semester: parseInt(formData.semester),
                branch: formData.branch,
              }
            : a
        )
      );
      toast.success('Classroom allocation updated');
    } else {
      const newAllocation: ClassroomAllocation = {
        _id: Date.now().toString(),
        classroomName: formData.classroomName,
        classroomNumber: formData.classroomNumber,
        capacity: parseInt(formData.capacity),
        department: formData.department,
        semester: parseInt(formData.semester),
        branch: formData.branch,
        isActive: true,
      };
      setAllocations(prev => [...prev, newAllocation]);
      toast.success('Classroom allocated successfully');
    }

    setFormData({
      classroomName: '',
      classroomNumber: '',
      capacity: '',
      department: '',
      semester: '',
      branch: '',
    });
    setShowForm(false);
    setEditingId(null);
    setLoading(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to remove this classroom allocation?')) return;
    setAllocations(prev => prev.filter(a => a._id !== id));
    toast.success('Classroom allocation removed');
  };

  const handleEdit = (allocation: ClassroomAllocation) => {
    setFormData({
      classroomName: allocation.classroomName,
      classroomNumber: allocation.classroomNumber,
      capacity: allocation.capacity.toString(),
      department: allocation.department,
      semester: allocation.semester.toString(),
      branch: allocation.branch,
    });
    setEditingId(allocation._id);
    setShowForm(true);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Classroom Allocations</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            if (!showForm) {
              setFormData({
                classroomName: '',
                classroomNumber: '',
                capacity: '',
                department: '',
                semester: '',
                branch: '',
              });
            }
          }}
          className={styles.addBtn}
        >
          {showForm ? '✕ Close' : '+ New Allocation'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Classroom Name</label>
              <input
                type="text"
                name="classroomName"
                value={formData.classroomName}
                onChange={handleInputChange}
                placeholder="e.g., Lab A, Room 101"
                className={styles.input}
                disabled={loading}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Classroom Number</label>
              <input
                type="text"
                name="classroomNumber"
                value={formData.classroomNumber}
                onChange={handleInputChange}
                placeholder="e.g., LAB-001"
                className={styles.input}
                disabled={loading}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Capacity</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleInputChange}
                placeholder="e.g., 50"
                min="1"
                className={styles.input}
                disabled={loading}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className={styles.select}
                disabled={loading}
              >
                <option value="">Select Department</option>
                <option value="CSE">Computer Science</option>
                <option value="ECE">Electronics</option>
                <option value="ME">Mechanical</option>
                <option value="EE">Electrical</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Semester</label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleInputChange}
                className={styles.select}
                disabled={loading}
              >
                <option value="">Select Semester</option>
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Semester {i + 1}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Branch / Section</label>
              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleInputChange}
                placeholder="e.g., A, B, C"
                className={styles.input}
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading ? 'Saving...' : editingId ? 'Update Allocation' : 'Create Allocation'}
          </button>
        </form>
      )}

      <div className={styles.content}>
        {allocations.length === 0 ? (
          <div className={styles.empty}>
            <p>No classroom allocations yet.</p>
            <button
              onClick={() => setShowForm(true)}
              className={styles.emptyBtn}
            >
              Create First Allocation
            </button>
          </div>
        ) : (
          <div className={styles.table}>
            <table>
              <thead>
                <tr>
                  <th>Classroom Name</th>
                  <th>Number</th>
                  <th>Capacity</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Branch</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => (
                  <tr key={alloc._id}>
                    <td>{alloc.classroomName}</td>
                    <td>{alloc.classroomNumber}</td>
                    <td>{alloc.capacity}</td>
                    <td>{alloc.department}</td>
                    <td>Sem {alloc.semester}</td>
                    <td>
                      <span className={styles.branch}>{alloc.branch}</span>
                    </td>
                    <td>
                      <span
                        className={
                          alloc.isActive
                            ? styles.statusActive
                            : styles.statusInactive
                        }
                      >
                        {alloc.isActive ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td className={styles.actions}>
                      <button
                        onClick={() => handleEdit(alloc)}
                        className={styles.editBtn}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(alloc._id)}
                        className={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
