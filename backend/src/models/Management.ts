import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IManagement extends Document {
  userId: Types.ObjectId;
  department: string;
  accessLevel: string;
}

const ManagementSchema = new Schema<IManagement>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  department: { type: String, required: true },
  accessLevel: { type: String, required: true },
}, { timestamps: true, collection: 'managements' });

export default mongoose.model<IManagement>('Management', ManagementSchema);
