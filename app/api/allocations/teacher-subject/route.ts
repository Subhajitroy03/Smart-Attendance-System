import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import TeacherSubjectAllocation from '@/models/TeacherSubjectAllocation';
import Teacher from '@/models/Teacher';
import Subject from '@/models/Subject';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get('subjectId');
    const semester = searchParams.get('semester');
    const department = searchParams.get('department');

    const query: Record<string, any> = {};
    if (subjectId) query.subjectId = subjectId;
    if (semester) query.semester = parseInt(semester);
    if (department) query.department = department;

    const allocations = await TeacherSubjectAllocation.find(query)
      .populate('teacherId', 'name abbreviation employeeId email')
      .populate('subjectId', 'subjectCode subjectName');

    return NextResponse.json({ data: allocations }, { status: 200 });
  } catch (error) {
    console.error('Error fetching allocations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch allocations' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { teacherId, subjectId, department, semester, isVerified } =
      await req.json();

    if (!teacherId || !subjectId || !department || !semester) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if teacher and subject exist
    const teacher = await Teacher.findById(teacherId);
    const subject = await Subject.findById(subjectId);

    if (!teacher || !subject) {
      return NextResponse.json(
        { error: 'Teacher or subject not found' },
        { status: 404 }
      );
    }

    const allocation = await TeacherSubjectAllocation.create({
      teacherId,
      subjectId,
      department,
      semester,
      isVerified: isVerified || false,
    });

    const populated = await allocation.populate([
      { path: 'teacherId', select: 'name abbreviation employeeId email' },
      { path: 'subjectId', select: 'subjectCode subjectName' },
    ]);

    return NextResponse.json({ data: populated }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating allocation:', error);
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'This teacher is already allocated to this subject' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create allocation' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const id = new URL(req.url).searchParams.get('id');
    const { isVerified } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Allocation ID required' },
        { status: 400 }
      );
    }

    const allocation = await TeacherSubjectAllocation.findByIdAndUpdate(
      id,
      { isVerified },
      { new: true }
    )
      .populate('teacherId', 'name abbreviation employeeId email')
      .populate('subjectId', 'subjectCode subjectName');

    return NextResponse.json({ data: allocation }, { status: 200 });
  } catch (error) {
    console.error('Error updating allocation:', error);
    return NextResponse.json(
      { error: 'Failed to update allocation' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const id = new URL(req.url).searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Allocation ID required' },
        { status: 400 }
      );
    }

    await TeacherSubjectAllocation.findByIdAndDelete(id);

    return NextResponse.json(
      { message: 'Allocation deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting allocation:', error);
    return NextResponse.json(
      { error: 'Failed to delete allocation' },
      { status: 500 }
    );
  }
}
