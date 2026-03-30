'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import styles from './AttendancePage.module.css';
import { Button } from '@/components/ui/FormComponents';
import LiveAttendance from '@/components/LiveAttendance';

const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const SUBJECTS = {
  'CSE-5': [
    { code: 'CS501', name: 'Operating Systems', teacher: 'Dr. Ananya Bose' },
    { code: 'CS502', name: 'Database Management', teacher: 'Prof. Sanjay Das' },
    { code: 'CS503', name: 'Computer Networks', teacher: 'Dr. Priya Roy' },
  ],
  'ECE-3': [
    { code: 'EC301', name: 'Digital Electronics', teacher: 'Prof. Rakesh Gupta' },
    { code: 'EC302', name: 'Signals & Systems', teacher: 'Dr. Mita Sen' },
  ],
};

// Mock classroom allocations
const MOCK_CLASSROOM_ALLOCATIONS = [
  { id: 'c1', name: 'CSE Lab A', roomNumber: 'LAB-A', capacity: 50, department: 'CSE', semester: 5, branch: 'A', isActive: true, image: '/uploads/classroom1.svg', studentsCount: 48 },
  { id: 'c2', name: 'CSE Lab B', roomNumber: 'LAB-B', capacity: 45, department: 'CSE', semester: 5, branch: 'B', isActive: true, image: '/uploads/classroom2.svg', studentsCount: 42 },
  { id: 'c3', name: 'Lecture Hall 1', roomNumber: 'LECT-A', capacity: 60, department: 'CSE', semester: 5, branch: 'A', isActive: true, image: '/uploads/classroom3.svg', studentsCount: 55 },
  { id: 'c4', name: 'ECE Lab', roomNumber: 'LAB-C', capacity: 40, department: 'ECE', semester: 3, branch: 'A', isActive: true, image: '/uploads/classroom4.svg', studentsCount: 38 },
  { id: 'c5', name: 'Lecture Hall 2', roomNumber: 'LECT-B', capacity: 65, department: 'CSE', semester: 5, branch: 'B', isActive: false, image: '/uploads/classroom5.svg', studentsCount: 60 },
];

// Mock teacher allocations per subject (subjectCode -> [abbreviations])
const MOCK_TEACHER_ALLOCATIONS: Record<string, string[]> = {
  CS501: ['ANB'],
  CS502: ['SND'],
  CS503: ['PRY'],
  EC301: ['RKG'],
  EC302: ['MTS'],
};

const MOCK_STUDENTS = [
  { _id: '1', name: 'Arjun Sharma', classRollNumber: '01', universityRollNumber: 'UR202101' },
  { _id: '2', name: 'Priya Patel', classRollNumber: '02', universityRollNumber: 'UR202102' },
  { _id: '3', name: 'Rahul Kumar', classRollNumber: '03', universityRollNumber: 'UR202103' },
  { _id: '4', name: 'Ananya Singh', classRollNumber: '04', universityRollNumber: 'UR202104' },
  { _id: '5', name: 'Deepak Verma', classRollNumber: '05', universityRollNumber: 'UR202105' },
  { _id: '6', name: 'Monika Das', classRollNumber: '06', universityRollNumber: 'UR202106' },
  { _id: '7', name: 'Suresh Rao', classRollNumber: '07', universityRollNumber: 'UR202107' },
  { _id: '8', name: 'Kavya Menon', classRollNumber: '08', universityRollNumber: 'UR202108' },
];

type AttendanceStatus = 'present' | 'absent' | 'late';

export default function AttendancePage() {
  const [department, setDepartment] = useState('CSE');
  const [semester, setSemester] = useState(5);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const subjectKey = `${department}-${semester}` as keyof typeof SUBJECTS;
  const subjects = SUBJECTS[subjectKey] || [];

  const markAll = (status: AttendanceStatus) => {
    const newAttendance: Record<string, AttendanceStatus> = {};
    MOCK_STUDENTS.forEach(s => { newAttendance[s._id] = status; });
    setAttendance(newAttendance);
  };

  const toggleStudent = (id: string) => {
    setAttendance(prev => {
      const cur = prev[id] || 'absent';
      const next: AttendanceStatus = cur === 'absent' ? 'present' : cur === 'present' ? 'late' : 'absent';
      return { ...prev, [id]: next };
    });
  };

  const handleSave = async () => {
    if (!selectedSubject) { toast.error('Please select a subject'); return; }
    if (Object.keys(attendance).length === 0) { toast.error('Please mark attendance for at least one student'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSubmitted(true);
    toast.success(`Attendance saved for ${date}!`);
  };

  const present = Object.values(attendance).filter(v => v === 'present').length;
  const late = Object.values(attendance).filter(v => v === 'late').length;
  const absent = Object.values(attendance).filter(v => v === 'absent').length;
  const marked = present + late + absent;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Attendance</h1>
          <p className={styles.pageSubtitle}>Mark daily attendance per subject</p>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controlsCard}>
        <div className={styles.controlsGrid}>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Department</label>
            <select className={styles.controlSelect} value={department} onChange={e => { setDepartment(e.target.value); setSelectedSubject(''); setAttendance({}); setSubmitted(false); }}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Semester</label>
            <select className={styles.controlSelect} value={semester} onChange={e => { setSemester(Number(e.target.value)); setSelectedSubject(''); setAttendance({}); setSubmitted(false); }}>
              {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Date</label>
            <input type="date" className={styles.controlInput} value={date} onChange={e => { setDate(e.target.value); setAttendance({}); setSubmitted(false); }} max={new Date().toISOString().split('T')[0]} />
          </div>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Subject</label>
            <select className={styles.controlSelect} value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setAttendance({}); setSubmitted(false); }}>
              <option value="">Select subject</option>
              {subjects.map(s => <option key={s.code} value={s.code}>{s.code} — {s.name}</option>)}
            </select>
          </div>
        </div>
        {selectedSubject && (
          <div className={styles.selectedSubjectInfo}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" /></svg>
              Teacher: {subjects.find(s => s.code === selectedSubject)?.teacher}
              {MOCK_TEACHER_ALLOCATIONS[selectedSubject as string] && (
                <span style={{ marginLeft: 12, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  ({MOCK_TEACHER_ALLOCATIONS[selectedSubject as string].join(', ')})
                </span>
              )}
          </div>
        )}
      </div>

      {/* Live Attendance camera grid */}
      <LiveAttendance classrooms={MOCK_CLASSROOM_ALLOCATIONS.filter(c => c.department === department && c.semester === semester)} />

      {selectedSubject && (
        <>
          {/* Stats */}
          <div className={styles.attendanceStats}>
            <div className={styles.statPill}>
              <span className={styles.statPillDot} style={{ background: 'var(--green)' }} />
              <span>{present} Present</span>
            </div>
            <div className={styles.statPill}>
              <span className={styles.statPillDot} style={{ background: 'var(--amber)' }} />
              <span>{late} Late</span>
            </div>
            <div className={styles.statPill}>
              <span className={styles.statPillDot} style={{ background: 'var(--rose)' }} />
              <span>{absent} Absent</span>
            </div>
            <div className={styles.statPill}>
              <span>{marked}/{MOCK_STUDENTS.length} Marked</span>
            </div>
            <div className={styles.markAllBtns}>
              <button className={`${styles.markAllBtn} ${styles.markAllPresent}`} onClick={() => markAll('present')}>All Present</button>
              <button className={`${styles.markAllBtn} ${styles.markAllAbsent}`} onClick={() => markAll('absent')}>All Absent</button>
            </div>
          </div>

          {/* Student List */}
          <div className={styles.studentListCard}>
            <div className={styles.listHeader}>
              <span>Roll</span>
              <span>Student Name</span>
              <span>University Roll</span>
              <span style={{ textAlign: 'center' }}>Status</span>
            </div>
            <div className={styles.studentList}>
              {MOCK_STUDENTS.map(student => {
                const status = attendance[student._id] || 'absent';
                return (
                  <div key={student._id} className={`${styles.studentRow} ${submitted ? styles.submitted : ''}`}>
                    <span className={styles.rollNum}>{student.classRollNumber}</span>
                    <span className={styles.studentName}>{student.name}</span>
                    <span className={styles.uniRoll}>{student.universityRollNumber}</span>
                    <div className={styles.statusToggle}>
                      <button
                        className={`${styles.statusBtn} ${status === 'present' ? styles.statusPresent : ''}`}
                        onClick={() => !submitted && setAttendance(prev => ({ ...prev, [student._id]: 'present' }))}
                      >P</button>
                      <button
                        className={`${styles.statusBtn} ${status === 'late' ? styles.statusLate : ''}`}
                        onClick={() => !submitted && setAttendance(prev => ({ ...prev, [student._id]: 'late' }))}
                      >L</button>
                      <button
                        className={`${styles.statusBtn} ${status === 'absent' ? styles.statusAbsent : ''}`}
                        onClick={() => !submitted && setAttendance(prev => ({ ...prev, [student._id]: 'absent' }))}
                      >A</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className={styles.listFooter}>
              {submitted ? (
                <div className={styles.submittedBadge}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Attendance saved successfully!
                  <button className={styles.editBtn} onClick={() => setSubmitted(false)}>Edit</button>
                </div>
              ) : (
                <Button loading={saving} onClick={handleSave}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Save Attendance
                </Button>
              )}
            </div>
          </div>
        </>
      )}

      {!selectedSubject && (
        <div className={styles.emptyState}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>Select a department, semester, date, and subject to start marking attendance</p>
        </div>
      )}
    </div>
  );
}
