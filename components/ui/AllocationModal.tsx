import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import styles from './AllocationModal.module.css';

interface Teacher {
  _id: string;
  name: string;
  abbreviation: string;
  employeeId: string;
  email: string;
}

interface Subject {
  _id: string;
  subjectCode: string;
  subjectName: string;
  semester: number;
  department: string;
}

interface Allocation {
  _id: string;
  teacherId: Teacher;
  subjectId: Subject;
  isVerified: boolean;
  allocationDate: string;
}

interface AllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  teachers: Teacher[];
  subjects: Subject[];
  onAllocationCreated: () => void;
}

export default function AllocationModal({
  isOpen,
  onClose,
  teachers,
  subjects,
  onAllocationCreated,
}: AllocationModalProps) {
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchAllocations();
    }
  }, [isOpen]);

  const fetchAllocations = async () => {
    try {
      const res = await fetch('/api/allocations/teacher-subject');
      if (!res.ok) throw new Error('Failed to fetch');
      const { data } = await res.json();
      setAllocations(data);
    } catch (err) {
      console.error('Error fetching allocations:', err);
      toast.error('Failed to load allocations');
    }
  };

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacher || !selectedSubject) {
      toast.error('Please select a teacher and subject');
      return;
    }

    setLoading(true);
    try {
      const subject = subjects.find((s) => s._id === selectedSubject);
      if (!subject) {
        toast.error('Subject not found');
        return;
      }

      const res = await fetch('/api/allocations/teacher-subject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: selectedTeacher,
          subjectId: selectedSubject,
          department: subject.department,
          semester: subject.semester,
          isVerified: false,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error);
      }

      toast.success('Teacher allocated to subject successfully');
      setSelectedTeacher('');
      setSelectedSubject('');
      fetchAllocations();
      onAllocationCreated();
    } catch (err: any) {
      console.error('Error allocating teacher:', err);
      toast.error(err.message || 'Failed to allocate teacher');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (allocationId: string) => {
    try {
      const res = await fetch(
        `/api/allocations/teacher-subject?id=${allocationId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isVerified: true }),
        }
      );

      if (!res.ok) throw new Error('Failed to verify');
      toast.success('Allocation verified');
      fetchAllocations();
    } catch (err) {
      console.error('Error verifying allocation:', err);
      toast.error('Failed to verify allocation');
    }
  };

  const handleDelete = async (allocationId: string) => {
    if (!confirm('Are you sure you want to remove this allocation?')) return;

    try {
      const res = await fetch(
        `/api/allocations/teacher-subject?id=${allocationId}`,
        { method: 'DELETE' }
      );

      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Allocation removed');
      fetchAllocations();
    } catch (err) {
      console.error('Error deleting allocation:', err);
      toast.error('Failed to remove allocation');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Allocate Teachers to Subjects">
      <div className={styles.container}>
        <form onSubmit={handleAllocate} className={styles.form}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Select Teacher</label>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className={styles.select}
              disabled={loading}
            >
              <option value="">-- Choose Teacher --</option>
              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name} ({teacher.abbreviation})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Select Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className={styles.select}
              disabled={loading}
            >
              <option value="">-- Choose Subject --</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.subjectCode} - {subject.subjectName} (Sem {subject.semester})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading || !selectedTeacher || !selectedSubject}
          >
            {loading ? 'Allocating...' : 'Allocate Teacher'}
          </button>
        </form>

        <div className={styles.allocationsList}>
          <h4 className={styles.heading}>Current Allocations</h4>
          {allocations.length === 0 ? (
            <p className={styles.empty}>No allocations yet</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Subject Code</th>
                  <th>Subject Name</th>
                  <th>Semester</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => (
                  <tr key={alloc._id}>
                    <td>
                      {alloc.teacherId.name} <br />
                      <small>({alloc.teacherId.abbreviation})</small>
                    </td>
                    <td>{alloc.subjectId.subjectCode}</td>
                    <td>{alloc.subjectId.subjectName}</td>
                    <td>{alloc.subjectId.semester}</td>
                    <td>
                      <span
                        className={
                          alloc.isVerified
                            ? styles.statusVerified
                            : styles.statusPending
                        }
                      >
                        {alloc.isVerified ? '✓ Verified' : '⏳ Pending'}
                      </span>
                    </td>
                    <td className={styles.actions}>
                      {!alloc.isVerified && (
                        <button
                          onClick={() => handleVerify(alloc._id)}
                          className={styles.verifyBtn}
                        >
                          Verify
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(alloc._id)}
                        className={styles.deleteBtn}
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
      </div>
    </Modal>
  );
}
