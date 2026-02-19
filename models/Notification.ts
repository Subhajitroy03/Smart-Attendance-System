import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface INotification extends Document {
  title: string;
  message: string;
  recipients: Types.ObjectId[] | 'all';
  readBy: Types.ObjectId[];
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    recipients: { type: Schema.Types.Mixed, default: 'all' }, // 'all' or array of Teacher ObjectIds
    readBy: [{ type: Schema.Types.ObjectId, ref: 'Teacher' }],
  },
  { timestamps: true }
);

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>('Notification', NotificationSchema);

export default Notification;
