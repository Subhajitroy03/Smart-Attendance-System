import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITeacherSubjectAllocation extends Document {
  teacherId: Types.ObjectId;
  subjectId: Types.ObjectId;
  department: string;
  semester: number;
  isVerified: boolean;
  allocationDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSubjectAllocationSchema = new Schema<ITeacherSubjectAllocation>(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    isVerified: { type: Boolean, default: false },
    allocationDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Ensure a teacher can only be allocated once per subject per semester
TeacherSubjectAllocationSchema.index(
  { teacherId: 1, subjectId: 1, semester: 1 },
  { unique: true }
);

const TeacherSubjectAllocation: Model<ITeacherSubjectAllocation> =
  mongoose.models.TeacherSubjectAllocation ||
  mongoose.model<ITeacherSubjectAllocation>(
    'TeacherSubjectAllocation',
    TeacherSubjectAllocationSchema
  );

export default TeacherSubjectAllocation;
