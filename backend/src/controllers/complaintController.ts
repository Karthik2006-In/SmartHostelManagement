import { Response } from 'express';
import Complaint from '../models/Complaint';
import Student from '../models/Student';
import Warden from '../models/Warden';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createAuditLog } from '../utils/auditLogger';

// Student: Create complaint
export const createComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findOne({ userId: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    // Auto-assign to a warden
    const wardens = await Warden.find();
    const assignedWarden = wardens.length > 0 ? wardens[Math.floor(Math.random() * wardens.length)] : null;

    const complaint = await Complaint.create({
      studentId: student._id,
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      priority: req.body.priority,
      roomNumber: req.body.roomNumber || student.roomNumber,
      imageUrl: req.body.imageUrl,
      assignedToId: assignedWarden?._id,
      assignedDate: assignedWarden ? new Date() : undefined,
    });

    await createAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      action: 'CREATE_COMPLAINT',
      entityType: 'Complaint',
      entityId: complaint._id.toString(),
      newValue: { title: req.body.title, category: req.body.category, priority: req.body.priority },
    });

    res.status(201).json({ success: true, data: complaint });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Student: Get my complaints
export const getMyComplaints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findOne({ userId: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const complaints = await Complaint.find({ studentId: student._id })
      .populate('assignedToId', 'hostelBlock contactNumber')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: complaints });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Warden: Get all complaints
export const getAllComplaintsWarden = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const warden = await Warden.findOne({ userId: req.user!.id });
    if (!warden) {
      res.status(404).json({ success: false, message: 'Warden profile not found' });
      return;
    }
    const complaints = await Complaint.find({ assignedToId: warden._id })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: complaints });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Management: Get all complaints
export const getAllComplaintsManagement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const complaints = await Complaint.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .populate({ path: 'assignedToId', populate: { path: 'userId', select: 'name email' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: complaints });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Warden: Update complaint status
export const updateComplaintStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found' });
      return;
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    if (resolutionNotes) complaint.resolutionNotes = resolutionNotes;
    if (status === 'RESOLVED') complaint.resolvedDate = new Date();
    await complaint.save();

    await createAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      action: 'UPDATE_COMPLAINT_STATUS',
      entityType: 'Complaint',
      entityId: id,
      oldValue: { status: oldStatus },
      newValue: { status, resolutionNotes },
    });

    res.json({ success: true, data: complaint });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
