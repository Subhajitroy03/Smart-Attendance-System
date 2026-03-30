import React, { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import styles from './AllocationModal.module.css';

interface Teacher {
  _id?: string;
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

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacher || !selectedSubject) {
      toast.error('Please select a teacher and subject');
      return;
    }

    const teacher = teachers.find(t => t._id === selectedTeacher);
    const subject = subjects.find(s => s._id === selectedSubject);

    if (!teacher || !subject) {
      toast.error('Teacher or subject not found');
      return;
    }

    // Check for duplicate
    if (allocations.some(a => a.teacherId._id === selectedTeacher && a.subjectId._id === selectedSubject)) {
      toast.error('This teacher is already allocated to this subject');
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 500));

    const newAllocation: Allocation = {
      _id: Date.now().toString(),
      teacherId: teacher,
      subjectId: subject,
      isVerified: false,
      allocationDate: new Date().toISOString(),
    };

    setAllocations(prev => [...prev, newAllocation]);
    toast.success('Teacher allocated to subject successfully');
    setSelectedTeacher('');
    setSelectedSubject('');
    onAllocationCreated();
    setLoading(false);
  };

  const handleVerify = (allocationId: string) => {
    setAllocations(prev =>
      prev.map(a => a._id === allocationId ? { ...a, isVerified: true } : a)
    );
    toast.success('Allocation verified');
  };

  const handleDelete = (allocationId: string) => {
    if (!confirm('Are you sure you want to remove this allocation?')) return;
    setAllocations(prev => prev.filter(a => a._id !== allocationId));
    toast.success('Allocation removed');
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
