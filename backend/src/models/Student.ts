import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudent extends Document {
  userId: Types.ObjectId;
  rollNumber: string;
  roomNumber: string;
  blockWing: string;
  yearOfStudy: number;
  admissionDate: Date;
  parentContact: string;
}

const StudentSchema = new Schema<IStudent>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  rollNumber: { type: String, required: true, unique: true },
  roomNumber: { type: String, required: true },
  blockWing: { type: String, default: '' },
  yearOfStudy: { type: Number, default: 1 },
  admissionDate: { type: Date, default: Date.now },
  parentContact: { type: String, default: '' },
}, { timestamps: true, collection: 'students' });

export default mongoose.model<IStudent>('Student', StudentSchema);
