import mongoose, { Schema, Document, Model, Types } from 'mongoose';

interface ITimeSlot {
  time: string;
  subjectId: Types.ObjectId;
  subjectCode: string;
  teacherId: Types.ObjectId;
  teacherAbbreviation: string;
  day: string;
}

export interface IRoutine extends Document {
  department: string;
  semester: number;
  className: string;
  slots: ITimeSlot[];
  createdAt: Date;
  updatedAt: Date;
}

const TimeSlotSchema = new Schema<ITimeSlot>({
  time: { type: String, required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  subjectCode: { type: String, required: true },
  teacherId: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
  teacherAbbreviation: { type: String, required: true },
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
});

const RoutineSchema = new Schema<IRoutine>(
  {
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    className: { type: String, required: true },
    slots: [TimeSlotSchema],
  },
  { timestamps: true }
);

const Routine: Model<IRoutine> =
  mongoose.models.Routine || mongoose.model<IRoutine>('Routine', RoutineSchema);

export default Routine;
