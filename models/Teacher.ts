import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITeacher extends Document {
  photo: string;
  name: string;
  employeeId: string;
  department: string;
  joiningYear: number;
  email: string;
  abbreviation: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    photo: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    employeeId: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    joiningYear: { type: Number, required: true },
    email: { type: String, required: true, unique: true },
    abbreviation: { type: String, required: true, uppercase: true, maxlength: 5 },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Teacher: Model<ITeacher> =
  mongoose.models.Teacher || mongoose.model<ITeacher>('Teacher', TeacherSchema);

export default Teacher;
