import mongoose, { Schema, Document, Types } from 'mongoose';

export type ComplaintCategory = 'MAINTENANCE' | 'TECHNICAL' | 'UTILITIES' | 'CLEANLINESS' | 'FOOD' | 'SECURITY' | 'OTHERS';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';
export type ComplaintStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';

export interface IComplaint extends Document {
  studentId: Types.ObjectId;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: Priority;
  roomNumber: string;
  imageUrl?: string;
  status: ComplaintStatus;
  assignedToId?: Types.ObjectId;
  assignedDate?: Date;
  resolvedDate?: Date;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['MAINTENANCE', 'TECHNICAL', 'UTILITIES', 'CLEANLINESS', 'FOOD', 'SECURITY', 'OTHERS'], required: true },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY'], required: true },
  roomNumber: { type: String, required: true },
  imageUrl: { type: String },
  status: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'RESOLVED'], default: 'PENDING' },
  assignedToId: { type: Schema.Types.ObjectId, ref: 'Warden' },
  assignedDate: { type: Date },
  resolvedDate: { type: Date },
  resolutionNotes: { type: String },
}, { timestamps: true, collection: 'complaints' });

export default mongoose.model<IComplaint>('Complaint', ComplaintSchema);
