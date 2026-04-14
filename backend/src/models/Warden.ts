import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IWarden extends Document {
  userId: Types.ObjectId;
  hostelBlock: string;
  contactNumber: string;
}

const WardenSchema = new Schema<IWarden>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  hostelBlock: { type: String, required: true },
  contactNumber: { type: String, required: true },
}, { timestamps: true, collection: 'wardens' });

export default mongoose.model<IWarden>('Warden', WardenSchema);
