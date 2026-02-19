import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IAttendanceRecord {
  studentId: Types.ObjectId;
  status: 'present' | 'absent' | 'late';
}

export interface IAttendance extends Document {
  date: Date;
  subjectId: Types.ObjectId;
  subjectCode: string;
  teacherId: Types.ObjectId;
  department: string;
  semester: number;
  className: string;
  records: IAttendanceRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceRecordSchema = new Schema<IAttendanceRecord>({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], required: true },
});

const AttendanceSchema = new Schema<IAttendance>(
  {
    date: { type: Date, required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    subjectCode: { type: String, required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    className: { type: String, required: true },
    records: [AttendanceRecordSchema],
  },
  { timestamps: true }
);

// Compound index: one attendance record per subject per class per date
AttendanceSchema.index({ date: 1, subjectId: 1, className: 1 }, { unique: true });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);

export default Attendance;
