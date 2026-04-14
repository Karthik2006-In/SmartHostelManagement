import { Request, Response } from 'express';
import SystemSetting from '../models/SystemSetting';

export const getSetting = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key } = req.params;
    const setting = await SystemSetting.findOne({ key });
    res.json({ success: true, value: setting?.value || null });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const upsertSetting = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    await SystemSetting.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    res.json({ success: true, message: 'Setting updated' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
