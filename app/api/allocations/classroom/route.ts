import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import ClassroomAllocation from '@/models/ClassroomAllocation';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const department = searchParams.get('department');
    const semester = searchParams.get('semester');
    const branch = searchParams.get('branch');

    const query: Record<string, any> = {};
    if (department) query.department = department;
    if (semester) query.semester = parseInt(semester);
    if (branch) query.branch = branch;

    const allocations = await ClassroomAllocation.find(query).sort({
      department: 1,
      semester: 1,
      branch: 1,
    });

    return NextResponse.json({ data: allocations }, { status: 200 });
  } catch (error) {
    console.error('Error fetching classroom allocations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch classroom allocations' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const {
      classroomName,
      classroomNumber,
      capacity,
      department,
      semester,
      branch,
    } = await req.json();

    if (
      !classroomName ||
      !classroomNumber ||
      !capacity ||
      !department ||
      !semester ||
      !branch
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const allocation = await ClassroomAllocation.create({
      classroomName,
      classroomNumber,
      capacity,
      department,
      semester,
      branch,
    });

    return NextResponse.json({ data: allocation }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating classroom allocation:', error);
    if (error.code === 11000) {
      return NextResponse.json(
        {
          error:
            'A classroom is already allocated for this branch/semester combination',
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create classroom allocation' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const id = new URL(req.url).searchParams.get('id');
    const updates = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Classroom allocation ID required' },
        { status: 400 }
      );
    }

    const allocation = await ClassroomAllocation.findByIdAndUpdate(id, updates, {
      new: true,
    });

    return NextResponse.json({ data: allocation }, { status: 200 });
  } catch (error) {
    console.error('Error updating classroom allocation:', error);
    return NextResponse.json(
      { error: 'Failed to update classroom allocation' },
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
        { error: 'Classroom allocation ID required' },
        { status: 400 }
      );
    }

    await ClassroomAllocation.findByIdAndDelete(id);

    return NextResponse.json(
      { message: 'Classroom allocation deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting classroom allocation:', error);
    return NextResponse.json(
      { error: 'Failed to delete classroom allocation' },
      { status: 500 }
    );
  }
}
