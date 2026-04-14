import { Response } from 'express';
import crypto from 'crypto';
import Outpass from '../models/Outpass';
import Student from '../models/Student';
import Warden from '../models/Warden';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createAuditLog } from '../utils/auditLogger';

const generateUniqueCode = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SH-${timestamp}-${random}`;
};

// Student: Apply for outpass
export const applyOutpass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findOne({ userId: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const uniqueCode = generateUniqueCode();
    const outpass = await Outpass.create({
      studentId: student._id,
      purpose: req.body.purpose,
      outDate: new Date(req.body.outDate),
      outTime: req.body.outTime,
      inTime: req.body.inTime,
      destination: req.body.destination,
      emergencyContact: req.body.emergencyContact,
      uniqueCode,
    });

    await createAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      action: 'APPLY_OUTPASS',
      entityType: 'Outpass',
      entityId: outpass._id.toString(),
      newValue: { purpose: req.body.purpose, destination: req.body.destination, uniqueCode },
    });

    res.status(201).json({ success: true, data: outpass });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Student: Get my outpasses
export const getMyOutpasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findOne({ userId: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const outpasses = await Outpass.find({ studentId: student._id })
      .populate({ path: 'approvedById', populate: { path: 'userId', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: outpasses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Warden: Get all pending outpass requests
export const getPendingOutpasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const outpasses = await Outpass.find({ status: 'PENDING' })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: outpasses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Warden: Get approved outpasses
export const getApprovedOutpasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const outpasses = await Outpass.find({ status: { $in: ['APPROVED', 'COMPLETED'] } })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .populate({ path: 'approvedById', populate: { path: 'userId', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: outpasses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


// Management: Get all outpasses
export const getAllOutpasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const outpasses = await Outpass.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .populate({ path: 'approvedById', populate: { path: 'userId', select: 'name email' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: outpasses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Warden: Approve or reject outpass
export const updateOutpassStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const warden = await Warden.findOne({ userId: req.user!.id });
    if (!warden) {
      res.status(404).json({ success: false, message: 'Warden profile not found' });
      return;
    }

    const outpass = await Outpass.findById(id);
    if (!outpass) {
      res.status(404).json({ success: false, message: 'Outpass not found' });
      return;
    }

    const oldStatus = outpass.status;
    outpass.status = status;
    if (status === 'APPROVED') {
      outpass.approvedById = warden._id as any;
      outpass.approvalDate = new Date();
    }
    if (rejectionReason) outpass.rejectionReason = rejectionReason;
    await outpass.save();

    await createAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      action: `OUTPASS_${status}`,
      entityType: 'Outpass',
      entityId: id,
      oldValue: { status: oldStatus },
      newValue: { status, rejectionReason },
    });

    res.json({ success: true, data: outpass });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Security: Verify QR code (two-step: Out and In)
export const verifyQRCode = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { uniqueCode } = req.body;

    if (!uniqueCode) {
      res.status(400).json({ success: false, message: 'QR code is required' });
      return;
    }

    const outpass = await Outpass.findOne({ uniqueCode })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } });

    if (!outpass) {
      res.status(404).json({ success: false, message: 'Invalid QR code — outpass not found' });
      return;
    }

    // Check status
    if (outpass.status === 'PENDING' || outpass.status === 'REJECTED') {
      res.status(400).json({
        success: false,
        message: `Outpass is not valid (current status: ${outpass.status})`,
        outpass,
      });
      return;
    }

    if (outpass.status === 'COMPLETED' || outpass.actualInTime) {
      res.status(409).json({
        success: false,
        alreadyExpired: true,
        message: 'This QR code has already expired. Return has already been recorded.',
        outpass,
      });
      return;
    }

    let scanMessage = '';
    let actionType = '';

    // Logic for two-step scanning
    if (!outpass.actualOutTime) {
      // Step 1: Student is leaving
      outpass.actualOutTime = new Date();
      outpass.verifiedAt = outpass.actualOutTime; // Keep legacy field updated
      outpass.verifiedById = req.user ? req.user.id : 'security';
      scanMessage = 'EXIT recorded. Student is now leaving the hostel.';
      actionType = 'EXIT_SCAN';
    } else {
      // Step 2: Student is returning
      outpass.actualInTime = new Date();
      outpass.status = 'COMPLETED';
      scanMessage = 'ENTRY recorded. Student has returned. Pass completed.';
      actionType = 'ENTRY_SCAN';
    }

    await outpass.save();

    await createAuditLog({
      userId: req.user?.id,
      userEmail: req.user?.email,
      userRole: req.user?.role || 'SECURITY',
      action: actionType,
      entityType: 'Outpass',
      entityId: outpass._id.toString(),
      newValue: { 
        uniqueCode, 
        actualOutTime: outpass.actualOutTime,
        actualInTime: outpass.actualInTime,
        status: outpass.status 
      },
    });

    res.json({
      success: true,
      message: scanMessage,
      type: actionType,
      outpass,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
