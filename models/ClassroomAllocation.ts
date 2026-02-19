import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IClassroomAllocation extends Document {
  classroomName: string;
  classroomNumber: string;
  capacity: number;
  department: string;
  semester: number;
  branch: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ClassroomAllocationSchema = new Schema<IClassroomAllocation>(
  {
    classroomName: { type: String, required: true, trim: true },
    classroomNumber: { type: String, required: true, uppercase: true },
    capacity: { type: Number, required: true, min: 1 },
    department: { type: String, required: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    branch: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Ensure a classroom is allocated only once per branch/semester/department combo
ClassroomAllocationSchema.index(
  { department: 1, semester: 1, branch: 1 },
  { unique: true }
);

const ClassroomAllocation: Model<IClassroomAllocation> =
  mongoose.models.ClassroomAllocation ||
  mongoose.model<IClassroomAllocation>(
    'ClassroomAllocation',
    ClassroomAllocationSchema
  );

export default ClassroomAllocation;
