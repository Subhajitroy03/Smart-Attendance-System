'use client';
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import { FormInput, FormSelect, Button, FormRow, FormActions } from '@/components/ui/FormComponents';
import styles from './StudentsPage.module.css';

interface Student {
  _id?: string;
  photo: string;
  name: string;
  yearOfStudy: number;
  passOutYear: number;
  semester: number;
  department: string;
  universityRollNumber: string;
  classRollNumber: string;
  registrationNumber: string;
  isVerified: boolean;
}

const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'BCA', 'MCA'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const DEMO_STUDENTS: Student[] = [
  { _id: '1', photo: '', name: 'Arjun Sharma', yearOfStudy: 3, passOutYear: 2026, semester: 5, department: 'CSE', universityRollNumber: 'UR202101', classRollNumber: '01', registrationNumber: 'REG2021001', isVerified: true },
  { _id: '2', photo: '', name: 'Priya Patel', yearOfStudy: 2, passOutYear: 2027, semester: 3, department: 'ECE', universityRollNumber: 'UR202215', classRollNumber: '15', registrationNumber: 'REG2022015', isVerified: true },
  { _id: '3', photo: '', name: 'Rahul Kumar', yearOfStudy: 1, passOutYear: 2028, semester: 1, department: 'ME', universityRollNumber: 'UR202330', classRollNumber: '30', registrationNumber: 'REG2023030', isVerified: false },
  { _id: '4', photo: '', name: 'Ananya Singh', yearOfStudy: 3, passOutYear: 2026, semester: 5, department: 'CSE', universityRollNumber: 'UR202108', classRollNumber: '08', registrationNumber: 'REG2021008', isVerified: true },
  { _id: '5', photo: '', name: 'Deepak Verma', yearOfStudy: 2, passOutYear: 2027, semester: 3, department: 'CE', universityRollNumber: 'UR202222', classRollNumber: '22', registrationNumber: 'REG2022022', isVerified: false },
];

const emptyForm: Omit<Student, '_id'> = {
  photo: '', name: '', yearOfStudy: 1, passOutYear: new Date().getFullYear() + 4,
  semester: 1, department: 'CSE', universityRollNumber: '', classRollNumber: '',
  registrationNumber: '', isVerified: false,
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(DEMO_STUDENTS);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterSem, setFilterSem] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<Omit<Student, '_id'>>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filterDept) params.set('department', filterDept);
      if (filterSem) params.set('semester', filterSem);
      if (search) params.set('search', search);
      const res = await fetch(`/api/students?${params}`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch {
      // Use demo data
    }
  }, [filterDept, filterSem, search]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (s: Student) => {
    setEditingStudent(s);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, ...rest } = s;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.universityRollNumber || !form.registrationNumber) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    try {
      const url = editingStudent ? `/api/students/${editingStudent._id}` : '/api/students';
      const method = editingStudent ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingStudent ? 'Student updated!' : 'Student added!');
        setModalOpen(false);
        fetchStudents();
      } else {
        // Demo mode
        const newStudent = { ...form, _id: Date.now().toString() };
        if (editingStudent) {
          setStudents(prev => prev.map(s => s._id === editingStudent._id ? { ...form, _id: editingStudent._id } : s));
          toast.success('Student updated!');
        } else {
          setStudents(prev => [...prev, newStudent]);
          toast.success('Student added!');
        }
        setModalOpen(false);
      }
    } catch {
      const newStudent = { ...form, _id: Date.now().toString() };
      setStudents(prev => [...prev, newStudent]);
      toast.success('Student added! (Demo mode)');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await fetch(`/api/students/${id}`, { method: 'DELETE' });
    } catch { /* noop */ }
    setStudents(prev => prev.filter(s => s._id !== id));
    toast.success('Student removed');
  };

  const handleVerify = async (s: Student) => {
    try {
      await fetch(`/api/students/${s._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...s, isVerified: !s.isVerified }),
      });
    } catch { /* noop */ }
    setStudents(prev => prev.map(st => st._id === s._id ? { ...st, isVerified: !st.isVerified } : st));
    toast.success(s.isVerified ? 'Student unverified' : 'Student verified!');
  };

  const filtered = students.filter(s => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.universityRollNumber.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || s.department === filterDept;
    const matchSem = !filterSem || s.semester === Number(filterSem);
    return matchSearch && matchDept && matchSem;
  });

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Students</h1>
          <p className={styles.pageSubtitle}>{filtered.length} students {filterDept || filterSem ? 'filtered' : 'total'}</p>
        </div>
        <Button onClick={openAddModal}>
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
          </svg>
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <select className={styles.filterSelect} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className={styles.filterSelect} value={filterSem} onChange={e => setFilterSem(e.target.value)}>
          <option value="">All Semesters</option>
          {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll Numbers</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Pass-Out</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className={styles.emptyRow}>
                    No students found. Add your first student!
                  </td>
                </tr>
              ) : (
                filtered.map(student => (
                  <tr key={student._id} className={styles.tableRow}>
                    <td>
                      <div className={styles.studentInfo}>
                        <div className={styles.avatar}>
                          {student.photo ? (
                            <img src={student.photo} alt={student.name} />
                          ) : (
                            <span>{initials(student.name)}</span>
                          )}
                        </div>
                        <div>
                          <p className={styles.studentName}>{student.name}</p>
                          <p className={styles.studentReg}>Reg: {student.registrationNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={styles.rollInfo}>
                        <span className={styles.rollBadge}>U: {student.universityRollNumber}</span>
                        <span className={styles.rollBadge}>C: {student.classRollNumber}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-info">{student.department}</span></td>
                    <td><span className={styles.semText}>Sem {student.semester}</span></td>
                    <td>{student.passOutYear}</td>
                    <td>
                      <span className={`badge ${student.isVerified ? 'badge-success' : 'badge-warning'}`}>
                        {student.isVerified ? '✓ Verified' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button className={styles.actionBtn} onClick={() => setViewStudent(student)} title="View">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <button className={styles.actionBtn} onClick={() => openEditModal(student)} title="Edit">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          className={`${styles.actionBtn} ${student.isVerified ? styles.actionBtnDanger : styles.actionBtnSuccess}`}
                          onClick={() => handleVerify(student)}
                          title={student.isVerified ? 'Unverify' : 'Verify'}
                        >
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <button className={`${styles.actionBtn} ${styles.actionBtnDelete}`} onClick={() => handleDelete(student._id!)} title="Delete">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingStudent ? 'Edit Student' : 'Add New Student'} size="lg">
        <div className={styles.form}>
          <FormRow>
            <FormInput label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Arjun Sharma" />
            <FormSelect label="Department *" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </FormSelect>
          </FormRow>
          <FormRow>
            <FormInput label="University Roll Number *" value={form.universityRollNumber} onChange={e => setForm(f => ({ ...f, universityRollNumber: e.target.value }))} placeholder="e.g. UR202101" />
            <FormInput label="Class Roll Number *" value={form.classRollNumber} onChange={e => setForm(f => ({ ...f, classRollNumber: e.target.value }))} placeholder="e.g. 01" />
          </FormRow>
          <FormRow>
            <FormInput label="Registration Number *" value={form.registrationNumber} onChange={e => setForm(f => ({ ...f, registrationNumber: e.target.value }))} placeholder="e.g. REG2021001" />
            <FormSelect label="Semester *" value={form.semester} onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}>
              {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </FormSelect>
          </FormRow>
          <FormRow>
            <FormInput label="Year of Study *" type="number" min={1} max={6} value={form.yearOfStudy} onChange={e => setForm(f => ({ ...f, yearOfStudy: Number(e.target.value) }))} />
            <FormInput label="Pass-Out Year *" type="number" min={2024} max={2035} value={form.passOutYear} onChange={e => setForm(f => ({ ...f, passOutYear: Number(e.target.value) }))} />
          </FormRow>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Photo (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setForm(f => ({ ...f, photo: event.target?.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{
                padding: '0.75rem',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                width: '100%',
                fontSize: '0.9rem',
                fontFamily: 'inherit'
              }}
            />
          </div>
          <FormActions>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editingStudent ? 'Update Student' : 'Add Student'}</Button>
          </FormActions>
        </div>
      </Modal>

      {/* View Modal */}
      {viewStudent && (
        <Modal isOpen={!!viewStudent} onClose={() => setViewStudent(null)} title="Student Details" size="md">
          <div className={styles.viewDetails}>
            <div className={styles.viewAvatar}>
              {viewStudent.photo ? <img src={viewStudent.photo} alt={viewStudent.name} /> : <span>{initials(viewStudent.name)}</span>}
            </div>
            <h2 className={styles.viewName}>{viewStudent.name}</h2>
            <span className={`badge ${viewStudent.isVerified ? 'badge-success' : 'badge-warning'}`}>
              {viewStudent.isVerified ? '✓ Verified' : 'Pending Verification'}
            </span>
            <div className={styles.viewGrid}>
              {[
                ['Department', viewStudent.department],
                ['Semester', `Semester ${viewStudent.semester}`],
                ['Year of Study', `Year ${viewStudent.yearOfStudy}`],
                ['Pass-Out Year', viewStudent.passOutYear],
                ['University Roll', viewStudent.universityRollNumber],
                ['Class Roll', viewStudent.classRollNumber],
                ['Registration No.', viewStudent.registrationNumber],
              ].map(([k, v]) => (
                <div key={String(k)} className={styles.viewItem}>
                  <span className={styles.viewItemLabel}>{k}</span>
                  <span className={styles.viewItemValue}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
