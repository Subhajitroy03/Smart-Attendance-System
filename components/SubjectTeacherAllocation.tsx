import React, { useState } from 'react';
import toast from 'react-hot-toast';
import styles from './SubjectTeacherAllocation.module.css';

interface Teacher {
  _id: string;
  name: string;
  abbreviation: string;
}

interface Subject {
  _id?: string;
  subjectCode: string;
  subjectName: string;
  semester: number;
  department: string;
  assignedTeachers?: string[];
}

interface Allocation {
  _id: string;
  teacherId: Teacher;
  subjectId: {
    _id: string;
    subjectCode: string;
    subjectName: string;
    semester?: number;
  };
  isVerified: boolean;
}

interface SubjectTeacherAllocationProps {
  subjects: Subject[];
  onAllocationUpdated?: () => void;
}

const DEMO_TEACHERS: Teacher[] = [
  { _id: 't1', name: 'Dr. Ananya Bose', abbreviation: 'ANB' },
  { _id: 't2', name: 'Prof. Rakesh Gupta', abbreviation: 'RKG' },
  { _id: 't3', name: 'Dr. Meera Joshi', abbreviation: 'MRJ' },
  { _id: 't4', name: 'Prof. Sanjay Das', abbreviation: 'SND' },
  { _id: 't5', name: 'Dr. Priya Roy', abbreviation: 'PRY' },
  { _id: 't6', name: 'Dr. Mita Sen', abbreviation: 'MTS' },
];

export default function SubjectTeacherAllocation({
  subjects,
  onAllocationUpdated,
}: SubjectTeacherAllocationProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [availableTeachers] = useState<Teacher[]>(DEMO_TEACHERS);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(false);

  const handleTeacherSelect = async (teacherId: string) => {
    const subject = subjects.find((s) => s._id === selectedSubject);
    if (!subject) {
      toast.error('Subject not found');
      return;
    }

    // Check if already allocated
    if (allocations.some(a => a.teacherId._id === teacherId && a.subjectId._id === selectedSubject)) {
      toast.error('Teacher already allocated to this subject');
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 400));

    const teacher = availableTeachers.find(t => t._id === teacherId);
    if (!teacher) return;

    const newAllocation: Allocation = {
      _id: Date.now().toString(),
      teacherId: teacher,
      subjectId: {
        _id: selectedSubject,
        subjectCode: subject.subjectCode,
        subjectName: subject.subjectName,
        semester: subject.semester,
      },
      isVerified: true,
    };

    setAllocations(prev => [...prev, newAllocation]);
    toast.success('Teacher allocated successfully');
    onAllocationUpdated?.();
    setLoading(false);
  };

  const handleRemoveTeacher = (allocationId: string) => {
    if (!confirm('Remove this teacher allocation?')) return;
    setAllocations(prev => prev.filter(a => a._id !== allocationId));
    toast.success('Teacher removed from subject');
    onAllocationUpdated?.();
  };

  const subjectAllocations = allocations.filter(a => a.subjectId._id === selectedSubject);
  const allocatedTeacherIds = new Set(subjectAllocations.map(a => a.teacherId._id));
  const unallocatedTeachers = availableTeachers.filter(t => !allocatedTeacherIds.has(t._id));

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Allot Teachers to Subjects</h3>

      <div className={styles.selectGroup}>
        <label className={styles.label}>Select Subject</label>
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className={styles.select}
        >
          <option value="">-- Choose Subject --</option>
          {subjects.map((subject) => (
            <option key={subject._id} value={subject._id}>
              {subject.subjectCode} - {subject.subjectName} (Sem{' '}
              {subject.semester})
            </option>
          ))}
        </select>
      </div>

      {selectedSubject && (
        <div className={styles.selectGroup}>
          <label className={styles.label}>Select Teacher</label>
          <select
            className={styles.select}
            onChange={(e) => {
              const teacherId = e.target.value;
              if (teacherId) {
                handleTeacherSelect(teacherId);
              }
            }}
          >
            <option value="">-- Select Teacher --</option>
            {unallocatedTeachers.length > 0 && unallocatedTeachers.map((teacher) => (
              <option key={teacher._id} value={teacher._id}>
                {teacher.name} ({teacher.abbreviation})
              </option>
            ))}
          </select>
          {unallocatedTeachers.length === 0 && (
            <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>
              All available teachers have been allocated
            </p>
          )}
        </div>
      )}

      {selectedSubject && (
        <>
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>
              Available Teachers for Allocation
            </h4>
            {unallocatedTeachers.length === 0 ? (
              <p className={styles.empty}>
                All available teachers have been allocated
              </p>
            ) : (
              <div className={styles.teacherGrid}>
                {unallocatedTeachers.map((teacher) => (
                  <div key={teacher._id} className={styles.teacherCard}>
                    <div className={styles.teacherInfo}>
                      <p className={styles.teacherName}>{teacher.name}</p>
                      <p className={styles.teacherAbbr}>{teacher.abbreviation}</p>
                    </div>
                    <button
                      onClick={() => handleTeacherSelect(teacher._id)}
                      className={styles.allotBtn}
                      disabled={loading}
                    >
                      {loading ? '...' : 'Allot'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Currently Allotted Teachers</h4>
            {subjectAllocations.length === 0 ? (
              <p className={styles.empty}>No teachers allocated yet</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Teacher Name</th>
                    <th>Abbreviation</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectAllocations.map((alloc) => (
                    <tr key={alloc._id}>
                      <td>{alloc.teacherId.name}</td>
                      <td>
                        <span className={styles.abbr}>
                          {alloc.teacherId.abbreviation}
                        </span>
                      </td>
                      <td>
                        <span className={styles.statusVerified}>Allotted</span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleRemoveTeacher(alloc._id)}
                          className={styles.removeBtn}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
