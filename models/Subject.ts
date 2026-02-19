import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISubject extends Document {
  subjectCode: string;
  subjectName: string;
  semester: number;
  department: string;
  assignedTeachers: Types.ObjectId[];
  teacherAbbreviations: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    subjectCode: { type: String, required: true, unique: true, uppercase: true },
    subjectName: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    department: { type: String, required: true },
    assignedTeachers: [{ type: Schema.Types.ObjectId, ref: 'Teacher' }],
    teacherAbbreviations: [{ type: String }],
  },
  { timestamps: true }
);

const Subject: Model<ISubject> =
  mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema);

export default Subject;
