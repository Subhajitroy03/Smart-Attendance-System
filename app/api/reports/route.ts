import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const department = searchParams.get('department');
  const semester = searchParams.get('semester');
  const subjectCode = searchParams.get('subjectCode');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const attendanceQuery: Record<string, any> = {};
  if (department) attendanceQuery.department = department;
  if (semester) attendanceQuery.semester = Number(semester);
  if (subjectCode) attendanceQuery.subjectCode = subjectCode;

  const attendanceRecords = await Attendance.find(attendanceQuery);
  const students = await Student.find(
    department ? { department } : semester ? { semester: Number(semester) } : {}
  );

  // Calculate per-student attendance
  const studentMap: Record<string, { name: string; roll: string; attended: number; total: number }> = {};

  students.forEach(s => {
    studentMap[s._id.toString()] = {
      name: s.name,
      roll: s.universityRollNumber,
      attended: 0,
      total: 0,
    };
  });

  attendanceRecords.forEach(record => {
    record.records.forEach(r => {
      const id = r.studentId.toString();
      if (studentMap[id]) {
        studentMap[id].total += 1;
        if (r.status === 'present' || r.status === 'late') {
          studentMap[id].attended += 1;
        }
      }
    });
  });

  const report = Object.entries(studentMap).map(([id, data]) => ({
    studentId: id,
    name: data.name,
    universityRollNumber: data.roll,
    totalClasses: data.total,
    attended: data.attended,
    percentage: data.total > 0 ? Math.round((data.attended / data.total) * 1000) / 10 : 0,
  }));

  return NextResponse.json(report);
}
