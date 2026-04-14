import { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import Student from '../models/Student';
import User from '../models/User';
import Complaint from '../models/Complaint';
import Outpass from '../models/Outpass';
import AuditLog from '../models/AuditLog';

const sendExcel = (res: Response, workbook: XLSX.WorkBook, filename: string) => {
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  res.send(buffer);
};

export const exportStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const students = await Student.find().populate('userId', 'name email phoneNumber isActive createdAt') as any[];
    const rows = students.map((s) => ({
      'Name': s.userId?.name || '',
      'Email': s.userId?.email || '',
      'Phone': s.userId?.phoneNumber || '',
      'Roll Number': s.rollNumber,
      'Room Number': s.roomNumber,
      'Block/Wing': s.blockWing,
      'Year of Study': s.yearOfStudy,
      'Admission Date': s.admissionDate ? new Date(s.admissionDate).toLocaleDateString('en-IN') : '',
      'Parent Contact': s.parentContact,
      'Active': s.userId?.isActive ? 'Yes' : 'No',
      'Registered On': s.userId?.createdAt ? new Date(s.userId.createdAt).toLocaleDateString('en-IN') : '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    sendExcel(res, wb, `students_${Date.now()}.xlsx`);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const exportComplaints = async (req: Request, res: Response): Promise<void> => {
  try {
    const complaints = await Complaint.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'assignedToId', populate: { path: 'userId', select: 'name' } }) as any[];

    const rows = complaints.map((c) => ({
      'Title': c.title,
      'Description': c.description,
      'Category': c.category,
      'Priority': c.priority,
      'Status': c.status,
      'Room Number': c.roomNumber,
      'Student Name': c.studentId?.userId?.name || '',
      'Student Email': c.studentId?.userId?.email || '',
      'Assigned Warden': c.assignedToId?.userId?.name || 'Unassigned',
      'Assigned Date': c.assignedDate ? new Date(c.assignedDate).toLocaleDateString('en-IN') : '',
      'Resolved Date': c.resolvedDate ? new Date(c.resolvedDate).toLocaleDateString('en-IN') : '',
      'Resolution Notes': c.resolutionNotes || '',
      'Created At': new Date(c.createdAt).toLocaleDateString('en-IN'),
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Complaints');
    sendExcel(res, wb, `complaints_${Date.now()}.xlsx`);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const exportOutpasses = async (req: Request, res: Response): Promise<void> => {
  try {
    const outpasses = await Outpass.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
      .populate({ path: 'approvedById', populate: { path: 'userId', select: 'name' } }) as any[];

    const rows = outpasses.map((o) => ({
      'Unique Code': o.uniqueCode,
      'Student Name': o.studentId?.userId?.name || '',
      'Student Email': o.studentId?.userId?.email || '',
      'Student Phone': o.studentId?.userId?.phoneNumber || '',
      'Roll Number': o.studentId?.rollNumber || '',
      'Purpose': o.purpose,
      'Out Date': new Date(o.outDate).toLocaleDateString('en-IN'),
      'Out Time': o.outTime,
      'In Time': o.inTime,
      'Destination': o.destination,
      'Emergency Contact': o.emergencyContact,
      'Status': o.status,
      'Approved By': o.approvedById?.userId?.name || '',
      'Actual Exit': o.actualOutTime ? new Date(o.actualOutTime).toLocaleString('en-IN') : 'Not Left',
      'Actual Entry': o.actualInTime ? new Date(o.actualInTime).toLocaleString('en-IN') : 'Not Returned',
      'Approval Date': o.approvalDate ? new Date(o.approvalDate).toLocaleDateString('en-IN') : '',
      'QR Verified At': o.verifiedAt ? new Date(o.verifiedAt).toLocaleString('en-IN') : 'Not Verified',
      'Rejection Reason': o.rejectionReason || '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Outpasses');
    sendExcel(res, wb, `outpasses_${Date.now()}.xlsx`);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const exportAuditLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(5000) as any[];
    const rows = logs.map((l) => ({
      'Action': l.action,
      'Entity Type': l.entityType,
      'Entity ID': l.entityId,
      'User Email': l.userEmail || '',
      'User Role': l.userRole || '',
      'Old Value': l.oldValue || '',
      'New Value': l.newValue || '',
      'Timestamp': new Date(l.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Audit Logs');
    sendExcel(res, wb, `audit_logs_${Date.now()}.xlsx`);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const exportAll = async (req: Request, res: Response): Promise<void> => {
  try {
    const [students, complaints, outpasses] = await Promise.all([
      Student.find().populate('userId', 'name email phoneNumber isActive createdAt') as Promise<any[]>,
      Complaint.find()
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
        .populate({ path: 'assignedToId', populate: { path: 'userId', select: 'name' } }) as Promise<any[]>,
      Outpass.find()
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phoneNumber' } })
        .populate({ path: 'approvedById', populate: { path: 'userId', select: 'name' } }) as Promise<any[]>,
    ]);

    const wb = XLSX.utils.book_new();

    // Students sheet
    const studentRows = students.map((s: any) => ({
      'Name': s.userId?.name || '',
      'Email': s.userId?.email || '',
      'Roll Number': s.rollNumber,
      'Room Number': s.roomNumber,
      'Block/Wing': s.blockWing,
      'Year of Study': s.yearOfStudy,
      'Parent Contact': s.parentContact,
      'Active': s.userId?.isActive ? 'Yes' : 'No',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(studentRows), 'Students');

    // Complaints sheet
    const complaintRows = complaints.map((c: any) => ({
      'Title': c.title,
      'Category': c.category,
      'Priority': c.priority,
      'Status': c.status,
      'Room': c.roomNumber,
      'Student Name': c.studentId?.userId?.name || '',
      'Assigned Warden': c.assignedToId?.userId?.name || 'Unassigned',
      'Created At': new Date(c.createdAt).toLocaleDateString('en-IN'),
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(complaintRows), 'Complaints');

    // Outpasses sheet
    const outpassRows = outpasses.map((o: any) => ({
      'Code': o.uniqueCode,
      'Student Name': o.studentId?.userId?.name || '',
      'Purpose': o.purpose,
      'Destination': o.destination,
      'Out Date': new Date(o.outDate).toLocaleDateString('en-IN'),
      'Status': o.status,
      'Approved By': o.approvedById?.userId?.name || 'N/A',
      'QR Verified': o.verifiedAt ? new Date(o.verifiedAt).toLocaleString('en-IN') : 'No',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(outpassRows), 'Outpasses');

    sendExcel(res, wb, `hostel_full_report_${Date.now()}.xlsx`);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
