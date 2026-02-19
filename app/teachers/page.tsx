'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import AllocationModal from '@/components/ui/AllocationModal';
import { FormInput, FormSelect, Button, FormRow, FormActions } from '@/components/ui/FormComponents';
import styles from '@/app/students/StudentsPage.module.css';
import pageStyles from './TeachersPage.module.css';

interface Teacher {
  _id?: string;
  photo: string;
  name: string;
  employeeId: string;
  department: string;
  joiningYear: number;
  email: string;
  abbreviation: string;
  isVerified: boolean;
}

const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'BCA', 'MCA', 'PHY', 'MATH', 'ENG', 'HUM'];

const DEMO_TEACHERS: Teacher[] = [
  { _id: '1', photo: '', name: 'Dr. Ananya Bose', employeeId: 'EMP001', department: 'CSE', joiningYear: 2018, email: 'ananya@school.edu', abbreviation: 'ANB', isVerified: true },
  { _id: '2', photo: '', name: 'Prof. Rakesh Gupta', employeeId: 'EMP002', department: 'ECE', joiningYear: 2015, email: 'rakesh@school.edu', abbreviation: 'RKG', isVerified: true },
  { _id: '3', photo: '', name: 'Dr. Meera Joshi', employeeId: 'EMP003', department: 'ME', joiningYear: 2020, email: 'meera@school.edu', abbreviation: 'MRJ', isVerified: false },
  { _id: '4', photo: '', name: 'Prof. Sanjay Das', employeeId: 'EMP004', department: 'CSE', joiningYear: 2017, email: 'sanjay@school.edu', abbreviation: 'SND', isVerified: true },
];

const emptyForm = {
  photo: '', name: '', employeeId: '', department: 'CSE',
  joiningYear: new Date().getFullYear(), email: '', abbreviation: '', isVerified: false,
};

const initials = (name: string) => name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase();

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>(DEMO_TEACHERS);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [allocationModalOpen, setAllocationModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingTeacher(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  };

  const openEditModal = (t: Teacher) => {
    setEditingTeacher(t);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, ...rest } = t;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.employeeId || !form.email || !form.abbreviation) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600)); // Simulate API
    if (editingTeacher) {
      setTeachers(prev => prev.map(t => t._id === editingTeacher._id ? { ...form, _id: editingTeacher._id } : t));
      toast.success('Teacher updated!');
    } else {
      setTeachers(prev => [...prev, { ...form, _id: Date.now().toString() }]);
      toast.success('Teacher added!');
    }
    setModalOpen(false);
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this teacher?')) return;
    setTeachers(prev => prev.filter(t => t._id !== id));
    toast.success('Teacher removed');
  };

  const handleVerify = (t: Teacher) => {
    setTeachers(prev => prev.map(tc => tc._id === t._id ? { ...tc, isVerified: !tc.isVerified } : tc));
    toast.success(t.isVerified ? 'Teacher unverified' : 'Teacher verified!');
  };

  const filtered = teachers.filter(t => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.employeeId.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || t.department === filterDept;
    return matchSearch && matchDept;
  });

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Teachers</h1>
          <p className={styles.pageSubtitle}>{filtered.length} faculty members</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={() => setAllocationModalOpen(true)}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zm-1.657 5.657a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM13 17a1 1 0 110-2v2zm-4 0v-2a1 1 0 110 2h1v-2h-1zM5.757 15.657a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707zM5 10a1 1 0 01-1-1V8a1 1 0 112 0v1a1 1 0 01-1 1zM5.757 5.757a1 1 0 000-1.414L5.05 5.05a1 1 0 101.414 1.414l.707-.707z" clipRule="evenodd" />
            </svg>
            Allocate Teachers
          </Button>
          <Button onClick={openAddModal}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
            Add Teacher
          </Button>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input type="text" placeholder="Search teachers..." value={search} onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
        </div>
        <select className={styles.filterSelect} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Teacher Cards */}
      <div className={pageStyles.teacherGrid}>
        {filtered.map(teacher => (
          <div key={teacher._id} className={pageStyles.teacherCard}>
            <div className={pageStyles.cardTop}>
              <div className={pageStyles.teacherAvatar}>
                {teacher.photo ? <img src={teacher.photo} alt={teacher.name} /> : <span>{initials(teacher.name)}</span>}
              </div>
              <div className={pageStyles.cardBadges}>
                <span className="badge badge-info">{teacher.abbreviation}</span>
                <span className={`badge ${teacher.isVerified ? 'badge-success' : 'badge-warning'}`}>
                  {teacher.isVerified ? '✓' : '?'}
                </span>
              </div>
            </div>
            <div className={pageStyles.cardBody}>
              <h3 className={pageStyles.teacherName}>{teacher.name}</h3>
              <p className={pageStyles.teacherDept}>{teacher.department} Department</p>
              <p className={pageStyles.teacherEmail}>{teacher.email}</p>
              <div className={pageStyles.teacherMeta}>
                <span className={pageStyles.metaItem}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
                  Joined {teacher.joiningYear}
                </span>
                <span className={pageStyles.metaItem}>
                  ID: {teacher.employeeId}
                </span>
              </div>
            </div>
            <div className={pageStyles.cardActions}>
              <button className={pageStyles.cardActionBtn} onClick={() => openEditModal(teacher)}>Edit</button>
              <button className={`${pageStyles.cardActionBtn} ${teacher.isVerified ? pageStyles.verifiedBtn : pageStyles.verifyBtn}`} onClick={() => handleVerify(teacher)}>
                {teacher.isVerified ? 'Unverify' : 'Verify'}
              </button>
              <button className={`${pageStyles.cardActionBtn} ${pageStyles.deleteBtn}`} onClick={() => handleDelete(teacher._id!)}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1', textAlign: 'center', padding: '48px 0' }}>No teachers found. Add faculty members!</p>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingTeacher ? 'Edit Teacher' : 'Add New Teacher'} size="lg">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormRow>
            <FormInput label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Dr. Ananya Bose" />
            <FormInput label="Employee ID *" value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))} placeholder="e.g. EMP001" />
          </FormRow>
          <FormRow>
            <FormInput label="Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="teacher@school.edu" />
            <FormInput label="Abbreviation *" value={form.abbreviation} onChange={e => setForm(f => ({ ...f, abbreviation: e.target.value.toUpperCase().slice(0, 5) }))} placeholder="e.g. ANB" />
          </FormRow>
          <FormRow>
            <FormSelect label="Department *" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </FormSelect>
            <FormInput label="Joining Year *" type="number" min={1990} max={new Date().getFullYear()} value={form.joiningYear} onChange={e => setForm(f => ({ ...f, joiningYear: Number(e.target.value) }))} />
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
            <Button loading={saving} onClick={handleSave}>{editingTeacher ? 'Update Teacher' : 'Add Teacher'}</Button>
          </FormActions>
        </div>
      </Modal>

      <AllocationModal
        isOpen={allocationModalOpen}
        onClose={() => setAllocationModalOpen(false)}
        teachers={teachers}
        subjects={[]}
        onAllocationCreated={() => toast.success('Allocation created')}
      />
    </div>
  );
}
