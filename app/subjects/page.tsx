'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import SubjectTeacherAllocation from '@/components/SubjectTeacherAllocation';
import { FormInput, FormSelect, Button, FormRow, FormActions } from '@/components/ui/FormComponents';
import styles from '@/app/students/StudentsPage.module.css';
import sStyles from './SubjectsPage.module.css';

interface Subject {
  _id?: string;
  subjectCode: string;
  subjectName: string;
  semester: number;
  department: string;
  teacherNames: string;
  teacherAbbreviations: string;
}

const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'BCA', 'MCA'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const DEMO_SUBJECTS: Subject[] = [
  { _id: '1', subjectCode: 'CS501', subjectName: 'Operating Systems', semester: 5, department: 'CSE', teacherNames: 'Dr. Ananya Bose', teacherAbbreviations: 'ANB' },
  { _id: '2', subjectCode: 'CS502', subjectName: 'Database Management Systems', semester: 5, department: 'CSE', teacherNames: 'Prof. Sanjay Das', teacherAbbreviations: 'SND' },
  { _id: '3', subjectCode: 'CS503', subjectName: 'Computer Networks', semester: 5, department: 'CSE', teacherNames: 'Dr. Priya Roy', teacherAbbreviations: 'PRY' },
  { _id: '4', subjectCode: 'EC301', subjectName: 'Digital Electronics', semester: 3, department: 'ECE', teacherNames: 'Prof. Rakesh Gupta', teacherAbbreviations: 'RKG' },
  { _id: '5', subjectCode: 'EC302', subjectName: 'Signals & Systems', semester: 3, department: 'ECE', teacherNames: 'Dr. Mita Sen', teacherAbbreviations: 'MTS' },
  { _id: '6', subjectCode: 'ME201', subjectName: 'Engineering Mechanics', semester: 3, department: 'ME', teacherNames: 'Dr. Meera Joshi', teacherAbbreviations: 'MRJ' },
];

const emptyForm = { subjectCode: '', subjectName: '', semester: 1, department: 'CSE', teacherNames: '', teacherAbbreviations: '' };

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>(DEMO_SUBJECTS);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterSem, setFilterSem] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [showAllocation, setShowAllocation] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); setModalOpen(true); };
  const openEdit = (s: Subject) => { setEditing(s); const { _id, ...rest } = s; setForm(rest); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.subjectCode || !form.subjectName) { toast.error('Subject code and name are required'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    if (editing) {
      setSubjects(prev => prev.map(s => s._id === editing._id ? { ...form, _id: editing._id } : s));
      toast.success('Subject updated!');
    } else {
      setSubjects(prev => [...prev, { ...form, _id: Date.now().toString() }]);
      toast.success('Subject created!');
    }
    setModalOpen(false);
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this subject?')) return;
    setSubjects(prev => prev.filter(s => s._id !== id));
    toast.success('Subject deleted');
  };

  const filtered = subjects.filter(s => {
    const matchSearch = !search || s.subjectName.toLowerCase().includes(search.toLowerCase()) || s.subjectCode.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || s.department === filterDept;
    const matchSem = !filterSem || s.semester === Number(filterSem);
    return matchSearch && matchDept && matchSem;
  });

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Subjects</h1>
          <p className={styles.pageSubtitle}>{filtered.length} subjects found</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={() => setShowAllocation(!showAllocation)}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zm-1.657 5.657a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM13 17a1 1 0 110-2v2zm-4 0v-2a1 1 0 110 2h1v-2h-1zM5.757 15.657a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707zM5 10a1 1 0 01-1-1V8a1 1 0 112 0v1a1 1 0 01-1 1zM5.757 5.757a1 1 0 000-1.414L5.05 5.05a1 1 0 101.414 1.414l.707-.707z" clipRule="evenodd" />
            </svg>
            {showAllocation ? 'Hide' : 'Allot'} Teachers
          </Button>
          <Button onClick={openAdd}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>
            Add Subject
          </Button>
        </div>
      </div>

      {showAllocation && (
        <div style={{ marginBottom: '2rem' }}>
          <SubjectTeacherAllocation subjects={subjects} />
        </div>
      )}

      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg>
          <input type="text" placeholder="Search subjects..." value={search} onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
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

      <div className={sStyles.subjectGrid}>
        {filtered.map(sub => (
          <div key={sub._id} className={sStyles.subjectCard}>
            <div className={sStyles.cardHeader}>
              <div className={sStyles.codeTag}>{sub.subjectCode}</div>
              <span className="badge badge-info">{sub.department}</span>
            </div>
            <h3 className={sStyles.subjectName}>{sub.subjectName}</h3>
            <div className={sStyles.subjectMeta}>
              <span className={sStyles.metaItem}>
                <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" /></svg>
                Semester {sub.semester}
              </span>
              <span className={sStyles.metaItem}>
                <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                {sub.teacherNames || 'No teacher assigned'}
              </span>
              {sub.teacherAbbreviations && (
                <span className={sStyles.abbr}>[{sub.teacherAbbreviations}]</span>
              )}
            </div>
            <div className={sStyles.cardActions}>
              <button className={sStyles.cardBtn} onClick={() => openEdit(sub)}>Edit</button>
              <button className={`${sStyles.cardBtn} ${sStyles.deleteCardBtn}`} onClick={() => handleDelete(sub._id!)}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1', textAlign: 'center', padding: '48px 0' }}>No subjects found.</p>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Subject' : 'Add New Subject'} size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormRow>
            <FormInput label="Subject Code *" value={form.subjectCode} onChange={e => setForm(f => ({ ...f, subjectCode: e.target.value.toUpperCase() }))} placeholder="e.g. CS501" />
            <FormSelect label="Department *" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </FormSelect>
          </FormRow>
          <FormInput label="Subject Name *" value={form.subjectName} onChange={e => setForm(f => ({ ...f, subjectName: e.target.value }))} placeholder="e.g. Operating Systems" />
          <FormRow>
            <FormSelect label="Semester *" value={form.semester} onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}>
              {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </FormSelect>
            <FormInput label="Teacher Abbreviation" value={form.teacherAbbreviations} onChange={e => setForm(f => ({ ...f, teacherAbbreviations: e.target.value.toUpperCase() }))} placeholder="e.g. ANB" />
          </FormRow>
          <FormInput label="Teacher Name(s)" value={form.teacherNames} onChange={e => setForm(f => ({ ...f, teacherNames: e.target.value }))} placeholder="e.g. Dr. Ananya Bose" />
          <FormActions>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editing ? 'Update' : 'Create Subject'}</Button>
          </FormActions>
        </div>
      </Modal>
    </div>
  );
}
