import { Response } from 'express';
import User from '../models/User';
import Student from '../models/Student';
import Warden from '../models/Warden';
import Management from '../models/Management';
import { AuthRequest } from '../middlewares/auth.middleware';

// GET all users with their profile info
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    const enriched = await Promise.all(users.map(async (u) => {
      let profile: any = null;
      if (u.role === 'STUDENT') {
        profile = await Student.findOne({ userId: u._id }).select('rollNumber roomNumber blockWing yearOfStudy');
      } else if (u.role === 'WARDEN') {
        profile = await Warden.findOne({ userId: u._id }).select('hostelBlock contactNumber');
      } else if (u.role === 'MANAGEMENT') {
        profile = await Management.findOne({ userId: u._id }).select('department accessLevel');
      }
      return { ...u.toObject(), profile };
    }));

    res.json({ success: true, data: enriched });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH toggle user active status
export const toggleUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, data: { isActive: user.isActive }, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE user
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    // Also delete associated profile
    if (user.role === 'STUDENT') await Student.deleteOne({ userId: id });
    else if (user.role === 'WARDEN') await Warden.deleteOne({ userId: id });
    else if (user.role === 'MANAGEMENT') await Management.deleteOne({ userId: id });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH reset password
export const resetPassword = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      return;
    }
    const user = await User.findById(id);
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    user.password = newPassword; // pre-save hook will hash it
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT update user profile details
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, email, phoneNumber, ...profileData } = req.body;
    
    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Update base user fields
    if (name) user.name = name;
    if (email) user.email = email.toLowerCase();
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    await user.save();

    // Update role-specific profile
    if (user.role === 'STUDENT') {
      await Student.findOneAndUpdate(
        { userId: user._id },
        { 
          rollNumber: profileData.rollNumber,
          roomNumber: profileData.roomNumber,
          blockWing: profileData.blockWing,
          yearOfStudy: profileData.yearOfStudy,
          parentContact: profileData.parentContact
        },
        { upsert: true, new: true }
      );
    } else if (user.role === 'WARDEN') {
      await Warden.findOneAndUpdate(
        { userId: user._id },
        { 
          hostelBlock: profileData.hostelBlock,
          contactNumber: profileData.contactNumber
        },
        { upsert: true, new: true }
      );
    } else if (user.role === 'MANAGEMENT') {
      await Management.findOneAndUpdate(
        { userId: user._id },
        { 
          department: profileData.department,
          accessLevel: profileData.accessLevel
        },
        { upsert: true, new: true }
      );
    }

    res.json({ success: true, message: 'User updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
