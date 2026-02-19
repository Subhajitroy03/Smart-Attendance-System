import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import styles from './SubjectTeacherAllocation.module.css';

interface Teacher {
  _id: string;
  name: string;
  abbreviation: string;
}

interface Subject {
  _id: string;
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
  };
  isVerified: boolean;
}

interface SubjectTeacherAllocationProps {
  subjects: Subject[];
  onAllocationUpdated?: () => void;
}

export default function SubjectTeacherAllocation({
  subjects,
  onAllocationUpdated,
}: SubjectTeacherAllocationProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [availableTeachers, setAvailableTeachers] = useState<Teacher[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchAllocationsForSubject(selectedSubject);
    }
  }, [selectedSubject]);

  const fetchTeachers = async () => {
    try {
      const res = await fetch('/api/teachers');
      if (!res.ok) throw new Error('Failed to fetch');
      const { data } = await res.json();
      setAvailableTeachers(data);
    } catch (err) {
      console.error('Error fetching teachers:', err);
      toast.error('Failed to load teachers');
    }
  };

  const fetchAllocationsForSubject = async (subjectId: string) => {
    try {
      const res = await fetch(
        `/api/allocations/teacher-subject?subjectId=${subjectId}`
      );
      if (!res.ok) throw new Error('Failed to fetch');
      const { data } = await res.json();
      setAllocations(data);
    } catch (err) {
      console.error('Error fetching allocations:', err);
      toast.error('Failed to load allocations');
    }
  };

  const handleTeacherSelect = async (teacherId: string) => {
    const subject = subjects.find((s) => s._id === selectedSubject);
    if (!subject) {
      toast.error('Subject not found');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/allocations/teacher-subject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId,
          subjectId: selectedSubject,
          department: subject.department,
          semester: subject.semester,
          isVerified: true,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error);
      }

      toast.success('Teacher allocated successfully');
      fetchAllocationsForSubject(selectedSubject);
      onAllocationUpdated?.();
    } catch (err: any) {
      console.error('Error allocating teacher:', err);
      toast.error(err.message || 'Failed to allocate teacher');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTeacher = async (allocationId: string) => {
    if (!confirm('Remove this teacher allocation?')) return;

    try {
      const res = await fetch(
        `/api/allocations/teacher-subject?id=${allocationId}`,
        { method: 'DELETE' }
      );

      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Teacher removed from subject');
      if (selectedSubject) {
        fetchAllocationsForSubject(selectedSubject);
      }
      onAllocationUpdated?.();
    } catch (err) {
      console.error('Error removing teacher:', err);
      toast.error('Failed to remove teacher');
    }
  };

  const allocatedTeacherIds = new Set(
    allocations.map((a) => a.teacherId._id)
  );

  const unallocatedTeachers = availableTeachers.filter(
    (t) => !allocatedTeacherIds.has(t._id)
  );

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
            {allocations.length === 0 ? (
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
                  {allocations.map((alloc) => (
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
