import mongoose, { Schema, Document, Types } from 'mongoose';

export type OutpassStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export interface IOutpass extends Document {
  studentId: Types.ObjectId;
  purpose: string;
  outDate: Date;
  outTime: string;
  inTime: string;
  destination: string;
  emergencyContact: string;
  uniqueCode: string;
  qrCodeUrl?: string;
  status: OutpassStatus;
  approvedById?: Types.ObjectId;
  approvalDate?: Date;
  rejectionReason?: string;
  verifiedAt?: Date;
  verifiedById?: string;
  actualOutTime?: Date;
  actualInTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OutpassSchema = new Schema<IOutpass>({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  purpose: { type: String, required: true },
  outDate: { type: Date, required: true },
  outTime: { type: String, required: true },
  inTime: { type: String, required: true },
  destination: { type: String, required: true },
  emergencyContact: { type: String, required: true },
  uniqueCode: { type: String, required: true, unique: true },
  qrCodeUrl: { type: String },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'], default: 'PENDING' },
  approvedById: { type: Schema.Types.ObjectId, ref: 'Warden' },
  approvalDate: { type: Date },
  rejectionReason: { type: String },
  verifiedAt: { type: Date },
  verifiedById: { type: String },
  actualOutTime: { type: Date },
  actualInTime: { type: Date },
}, { timestamps: true, collection: 'outpasses' });

export default mongoose.model<IOutpass>('Outpass', OutpassSchema);
