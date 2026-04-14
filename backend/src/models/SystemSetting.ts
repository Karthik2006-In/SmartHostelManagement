import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemSetting extends Document {
  key: string;
  value: string;
}

const SystemSettingSchema = new Schema<ISystemSetting>({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true },
}, { collection: 'systemsettings' });

export default mongoose.model<ISystemSetting>('SystemSetting', SystemSettingSchema);
