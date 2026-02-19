import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudent extends Document {
  photo: string;
  name: string;
  yearOfStudy: number;
  passOutYear: number;
  semester: number;
  department: string;
  universityRollNumber: string;
  classRollNumber: string;
  registrationNumber: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    photo: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    yearOfStudy: { type: Number, required: true, min: 1, max: 6 },
    passOutYear: { type: Number, required: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    department: { type: String, required: true },
    universityRollNumber: { type: String, required: true, unique: true },
    classRollNumber: { type: String, required: true },
    registrationNumber: { type: String, required: true, unique: true },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema);

export default Student;
