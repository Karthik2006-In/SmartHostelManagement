import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Student from '../models/Student';
import Warden from '../models/Warden';
import Management from '../models/Management';
import { createAuditLog } from '../utils/auditLogger';

const JWT_SECRET = process.env.JWT_SECRET || 'smarthostel';
const JWT_EXPIRES = '7d';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    if (role && user.role !== role) {
      res.status(403).json({ success: false, message: `This account is not registered as ${role}` });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    // Get role-specific profile
    let profile: any = null;
    if (user.role === 'STUDENT') {
      profile = await Student.findOne({ userId: user._id });
    } else if (user.role === 'WARDEN') {
      profile = await Warden.findOne({ userId: user._id });
    } else if (user.role === 'MANAGEMENT') {
      profile = await Management.findOne({ userId: user._id });
    }

    const token = jwt.sign(
      { id: user._id.toString(), email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    await createAuditLog({
      userId: user._id.toString(),
      userEmail: user.email,
      userRole: user.role,
      action: 'LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
      },
      profile,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const registerStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phoneNumber, rollNumber, roomNumber, blockWing, yearOfStudy, admissionDate, parentContact } = req.body;

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const user = await User.create({ name, email, password, phoneNumber, role: 'STUDENT' });
    const student = await Student.create({
      userId: user._id,
      rollNumber,
      roomNumber,
      blockWing: blockWing || '',
      yearOfStudy: Number(yearOfStudy) || 1,
      admissionDate: admissionDate ? new Date(admissionDate) : new Date(),
      parentContact: parentContact || '',
    });

    await createAuditLog({
      userId: user._id.toString(),
      userEmail: user.email,
      userRole: 'STUDENT',
      action: 'REGISTER',
      entityType: 'Student',
      entityId: student._id.toString(),
      newValue: { name, email, rollNumber, roomNumber },
    });

    res.status(201).json({ success: true, message: 'Student registered successfully', userId: user._id });
  } catch (err: any) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const registerWarden = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phoneNumber, hostelBlock, contactNumber } = req.body;

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const user = await User.create({ name, email, password, phoneNumber, role: 'WARDEN' });
    await Warden.create({ userId: user._id, hostelBlock, contactNumber });

    await createAuditLog({
      action: 'REGISTER',
      entityType: 'Warden',
      entityId: user._id.toString(),
      newValue: { name, email, hostelBlock },
    });

    res.status(201).json({ success: true, message: 'Warden registered successfully', userId: user._id });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const registerManagement = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phoneNumber, department, accessLevel } = req.body;

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const user = await User.create({ name, email, password, phoneNumber, role: 'MANAGEMENT' });
    await Management.create({ userId: user._id, department, accessLevel: accessLevel || 'ADMIN' });

    await createAuditLog({
      action: 'REGISTER',
      entityType: 'Management',
      entityId: user._id.toString(),
      newValue: { name, email, department },
    });

    res.status(201).json({ success: true, message: 'Management user registered successfully', userId: user._id });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const getMe = async (req: any, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    let profile: any = null;
    if (user.role === 'STUDENT') profile = await Student.findOne({ userId: user._id });
    else if (user.role === 'WARDEN') profile = await Warden.findOne({ userId: user._id });
    else if (user.role === 'MANAGEMENT') profile = await Management.findOne({ userId: user._id });

    res.json({ success: true, user, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
