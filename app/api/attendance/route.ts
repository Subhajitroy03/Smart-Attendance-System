import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();

  const { searchParams } = new URL(req.url);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};
  if (searchParams.get('department')) query.department = searchParams.get('department');
  if (searchParams.get('semester')) query.semester = Number(searchParams.get('semester'));
  if (searchParams.get('subjectCode')) query.subjectCode = searchParams.get('subjectCode');
  if (searchParams.get('startDate') && searchParams.get('endDate')) {
    query.date = {
      $gte: new Date(searchParams.get('startDate')!),
      $lte: new Date(searchParams.get('endDate')!),
    };
  }

  const records = await Attendance.find(query).populate('records.studentId', 'name universityRollNumber').sort({ date: -1 });
  return NextResponse.json(records);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();
  const body = await req.json();

  try {
    const existing = await Attendance.findOne({
      date: new Date(body.date),
      subjectId: body.subjectId,
      className: body.className,
    });

    if (existing) {
      // Update existing record
      existing.records = body.records;
      await existing.save();
      return NextResponse.json(existing);
    }

    const attendance = await Attendance.create({ ...body, date: new Date(body.date) });
    return NextResponse.json(attendance, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
