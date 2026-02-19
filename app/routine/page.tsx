'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import styles from './RoutinePage.module.css';
import { Button } from '@/components/ui/FormComponents';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = ['8:00–9:00', '9:00–10:00', '10:00–11:00', '11:30–12:30', '12:30–1:30', '2:00–3:00', '3:00–4:00'];
const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

type SlotData = { code: string; teacher: string; teacherName: string; color: string; room: string } | null;

// Mock Classrooms
const MOCK_CLASSROOMS = [
  { id: '1', name: 'Room 101', number: 'LAB-A', capacity: 50, department: 'CSE', semester: 5 },
  { id: '2', name: 'Room 102', number: 'LAB-B', capacity: 45, department: 'CSE', semester: 5 },
  { id: '3', name: 'Room 103', number: 'LAB-C', capacity: 55, department: 'CSE', semester: 5 },
  { id: '4', name: 'Room 104', number: 'LECT-A', capacity: 60, department: 'CSE', semester: 5 },
  { id: '5', name: 'Room 105', number: 'LECT-B', capacity: 65, department: 'CSE', semester: 5 },
];

// Mock Teachers
const MOCK_TEACHERS = [
  { abbreviation: 'ANB', name: 'Dr. Ananya Bose', department: 'CSE', email: 'ananya@school.edu' },
  { abbreviation: 'SND', name: 'Prof. Sanjay Das', department: 'CSE', email: 'sanjay@school.edu' },
  { abbreviation: 'PRY', name: 'Dr. Priya Roy', department: 'CSE', email: 'priya@school.edu' },
  { abbreviation: 'RKG', name: 'Prof. Rakesh Gupta', department: 'ECE', email: 'rakesh@school.edu' },
  { abbreviation: 'MTS', name: 'Dr. Mita Sen', department: 'ECE', email: 'mita@school.edu' },
];

const COLORS = [
  '#f0b429', '#6366f1', '#14b8a6', '#f43f5e', '#10b981',
  '#8b5cf6', '#ec4899', '#f97316', '#06b6d4', '#84cc16'
];

const SUBJECTS_BY_DEPT_SEM: Record<string, Array<{ code: string; name: string; teacher: string; teacherName: string; color: string }>> = {
  'CSE-5': [
    { code: 'CS501', name: 'Operating Systems', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f0b429' },
    { code: 'CS502', name: 'Database Management', teacher: 'SND', teacherName: 'Prof. Sanjay Das', color: '#6366f1' },
    { code: 'CS503', name: 'Computer Networks', teacher: 'PRY', teacherName: 'Dr. Priya Roy', color: '#14b8a6' },
    { code: 'CS504', name: 'Software Engineering', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f43f5e' },
    { code: 'CS505', name: 'Theory of Computation', teacher: 'RKG', teacherName: 'Prof. Rakesh Gupta', color: '#10b981' },
  ],
  'ECE-3': [
    { code: 'EC301', name: 'Digital Electronics', teacher: 'RKG', teacherName: 'Prof. Rakesh Gupta', color: '#f0b429' },
    { code: 'EC302', name: 'Signals & Systems', teacher: 'MTS', teacherName: 'Dr. Mita Sen', color: '#6366f1' },
  ],
};

const DEMO_ROUTINE: Record<string, Record<string, SlotData>> = {
  Monday: {
    '8:00–9:00': { code: 'CS501', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f0b429', room: 'LECT-A' },
    '9:00–10:00': { code: 'CS502', teacher: 'SND', teacherName: 'Prof. Sanjay Das', color: '#6366f1', room: 'LECT-B' },
    '11:30–12:30': { code: 'CS503', teacher: 'PRY', teacherName: 'Dr. Priya Roy', color: '#14b8a6', room: 'LAB-A' },
    '2:00–3:00': { code: 'CS504', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f43f5e', room: 'LAB-B' },
  },
  Tuesday: {
    '8:00–9:00': { code: 'CS502', teacher: 'SND', teacherName: 'Prof. Sanjay Das', color: '#6366f1', room: 'LECT-A' },
    '10:00–11:00': { code: 'CS505', teacher: 'RKG', teacherName: 'Prof. Rakesh Gupta', color: '#10b981', room: 'LAB-C' },
    '2:00–3:00': { code: 'CS503', teacher: 'PRY', teacherName: 'Dr. Priya Roy', color: '#14b8a6', room: 'LECT-B' },
  },
  Wednesday: {
    '9:00–10:00': { code: 'CS501', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f0b429', room: 'LAB-A' },
    '11:30–12:30': { code: 'CS504', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f43f5e', room: 'LAB-B' },
    '3:00–4:00': { code: 'CS502', teacher: 'SND', teacherName: 'Prof. Sanjay Das', color: '#6366f1', room: 'LECT-A' },
  },
  Thursday: {
    '8:00–9:00': { code: 'CS503', teacher: 'PRY', teacherName: 'Dr. Priya Roy', color: '#14b8a6', room: 'LAB-C' },
    '10:00–11:00': { code: 'CS505', teacher: 'RKG', teacherName: 'Prof. Rakesh Gupta', color: '#10b981', room: 'LECT-B' },
    '2:00–3:00': { code: 'CS501', teacher: 'ANB', teacherName: 'Dr. Ananya Bose', color: '#f0b429', room: 'LECT-A' },
  },
  Friday: {
    '9:00–10:00': { code: 'CS505', teacher: 'RKG', teacherName: 'Prof. Rakesh Gupta', color: '#10b981', room: 'LAB-A' },
    '11:30–12:30': { code: 'CS502', teacher: 'SND', teacherName: 'Prof. Sanjay Das', color: '#6366f1', room: 'LAB-B' },
  },
  Saturday: {},
};

export default function RoutinePage() {
  const [department, setDepartment] = useState('CSE');
  const [semester, setSemester] = useState(5);
  const [room, setRoom] = useState('LECT-A');
  const [routine, setRoutine] = useState<Record<string, Record<string, SlotData>>>(DEMO_ROUTINE);
  const [editMode, setEditMode] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ day: string; time: string } | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const subjectKey = `${department}-${semester}`;
  const availableSubjects = SUBJECTS_BY_DEPT_SEM[subjectKey] || [];
  const classroomsForDeptSem = MOCK_CLASSROOMS.filter(c => c.department === department && c.semester === semester);
  const getTeacherName = (abbr: string) => MOCK_TEACHERS.find(t => t.abbreviation === abbr)?.name || abbr;

  const handleSlotClick = (day: string, time: string) => {
    if (!editMode) return;
    setSelectedSlot({ day, time });
  };

  const assignSubject = (subject: typeof availableSubjects[0]) => {
    if (!selectedSlot) return;
    // Use selectedTeacher if available, otherwise use subject's default teacher
    const teacher = selectedTeacher || subject.teacher;
    const teacherName = selectedTeacher 
      ? getTeacherName(selectedTeacher) 
      : subject.teacherName;
    
    setRoutine(prev => ({
      ...prev,
      [selectedSlot.day]: {
        ...prev[selectedSlot.day],
        [selectedSlot.time]: { 
          code: subject.code, 
          teacher: teacher, 
          teacherName: teacherName,
          color: subject.color,
          room: room,
        },
      },
    }));
    setSelectedSlot(null);
    setSelectedTeacher('');
  };

  const clearSlot = (day: string, time: string) => {
    if (!editMode) return;
    setRoutine(prev => ({
      ...prev,
      [day]: { ...prev[day], [time]: null },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setSaving(false);
    setEditMode(false);
    toast.success('Timetable saved!');
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Timetable</h1>
          <p className={styles.pageSubtitle}>Visual schedule builder for class routines</p>
        </div>
        <div className={styles.headerActions}>
          {editMode ? (
            <>
              <Button variant="secondary" onClick={() => { setEditMode(false); setSelectedSlot(null); }}>Cancel</Button>
              <Button loading={saving} onClick={handleSave}>
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                Save Timetable
              </Button>
            </>
          ) : (
            <Button onClick={() => setEditMode(true)}>
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
              Edit Timetable
            </Button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <select className={styles.controlSelect} value={department} onChange={e => { setDepartment(e.target.value); setSelectedSlot(null); }}>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className={styles.controlSelect} value={semester} onChange={e => { setSemester(Number(e.target.value)); setSelectedSlot(null); }}>
          {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
        </select>
        <select 
          className={styles.controlSelect} 
          value={room} 
          onChange={e => setRoom(e.target.value)}
          title="Room for scheduled classes"
        >
          <option value="">Select Room</option>
          {classroomsForDeptSem.map(c => (
            <option key={c.id} value={c.number}>
              {c.name} ({c.number}) - Cap: {c.capacity}
            </option>
          ))}
        </select>
        <span className={styles.routineLabel}>{department} — Sem {semester} {room ? `— ${room}` : ''}</span>
        {editMode && <span className="badge badge-warning">● Editing Mode</span>}
      </div>

      {/* Subject Legend */}
      {availableSubjects.length > 0 && (
        <div className={styles.legend}>
          <span className={styles.legendLabel}>Subjects:</span>
          {availableSubjects.map(s => (
            <div key={s.code} className={styles.legendItem} style={{ borderColor: s.color + '44', background: s.color + '15' }}>
              <div className={styles.legendDot} style={{ background: s.color }} />
              <span className={styles.legendCode}>{s.code}</span>
              <span className={styles.legendName}>{s.name}</span>
              <span className={styles.legendTeacher}>[{s.teacher}]</span>
            </div>
          ))}
        </div>
      )}

      {/* Timetable Grid */}
      <div className={styles.tableContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.timetable}>
            <thead>
              <tr>
                <th className={styles.timeHeader}>Time</th>
                {DAYS.map(day => (
                  <th key={day} className={styles.dayHeader}>{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map(time => (
                <tr key={time} className={styles.timeRow}>
                  <td className={styles.timeLabel}>{time}</td>
                  {DAYS.map(day => {
                    const slot = routine[day]?.[time];
                    const isSelected = selectedSlot?.day === day && selectedSlot?.time === time;
                    return (
                      <td
                        key={day}
                        className={`${styles.slot} ${editMode ? styles.slotEditable : ''} ${isSelected ? styles.slotSelected : ''}`}
                        onClick={() => handleSlotClick(day, time)}
                      >
                        {slot ? (
                          <div className={styles.slotContent} style={{ borderLeftColor: slot.color, background: slot.color + '15' }}>
                            <span className={styles.slotCode} style={{ color: slot.color }}>{slot.code}</span>
                            <span className={styles.slotTeacher}>[{slot.teacher}]</span>
                            {slot.room && <span className={styles.slotRoom}>{slot.room}</span>}
                            {editMode && (
                              <button
                                className={styles.clearSlotBtn}
                                onClick={e => { e.stopPropagation(); clearSlot(day, time); }}
                              >×</button>
                            )}
                          </div>
                        ) : editMode ? (
                          <div className={styles.emptySlot}>
                            {isSelected ? 'Select subject ↓' : '+'}
                          </div>
                        ) : <div className={styles.emptySlotView} />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject Picker (shown when slot selected) */}
      {editMode && selectedSlot && (
        <div className={styles.subjectPicker}>
          <h3 className={styles.pickerTitle}>
            Assign subject to <strong>{selectedSlot.day}</strong> · {selectedSlot.time}
          </h3>
          
          <div className={styles.pickerSection}>
            <label className={styles.pickerLabel}>Select Subject</label>
            <div className={styles.pickerGrid}>
              {availableSubjects.map(s => (
                <button key={s.code} className={styles.pickerSubject} onClick={() => assignSubject(s)} style={{ borderColor: s.color + '44' }}>
                  <div className={styles.pickerDot} style={{ background: s.color }} />
                  <div>
                    <p className={styles.pickerCode} style={{ color: s.color }}>{s.code}</p>
                    <p className={styles.pickerName}>{s.name}</p>
                    <p className={styles.pickerTeacher}>[{s.teacher}]</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.pickerSection}>
            <label className={styles.pickerLabel}>Select Teacher (Optional)</label>
            <select 
              className={styles.pickerSelect}
              value={selectedTeacher}
              onChange={e => setSelectedTeacher(e.target.value)}
            >
              <option value="">Use subject's default teacher</option>
              {MOCK_TEACHERS.map(t => (
                <option key={t.abbreviation} value={t.abbreviation}>
                  {t.name} ({t.abbreviation})
                </option>
              ))}
            </select>
            {selectedTeacher && (
              <p className={styles.teacherNote}>
                Using {getTeacherName(selectedTeacher)} instead of default
              </p>
            )}
          </div>

          <button className={styles.pickerCancel} onClick={() => { setSelectedSlot(null); setSelectedTeacher(''); }}>Cancel</button>
        </div>
      )}
    </div>
  );
}
