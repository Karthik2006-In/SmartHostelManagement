import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Complaint from '../models/Complaint';
import Outpass from '../models/Outpass';
import Student from '../models/Student';
import Warden from '../models/Warden';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id, role } = req.user!;
    let notifications: any[] = [];

    if (role === 'MANAGEMENT') {
      // Management sees all recent pending complaints and outpasses
      const complaints = await Complaint.find({ status: 'PENDING' })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } });
      
      const outpasses = await Outpass.find({ status: 'PENDING' })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } });

      notifications = [
        ...complaints.map(c => ({
          _id: c._id,
          type: 'COMPLAINT',
          title: 'New Complaint',
          message: `${(c.studentId as any)?.userId?.name || 'A student'} raised a complaint`,
          time: c.createdAt,
          link: '/management/complaints'
        })),
        ...outpasses.map(o => ({
          _id: o._id,
          type: 'OUTPASS',
          title: 'Pending Outpass',
          message: `${(o.studentId as any)?.userId?.name || 'A student'} requested an outpass`,
          time: o.createdAt,
          link: '/management/outpass'
        }))
      ];
    } 
    else if (role === 'WARDEN') {
      const warden = await Warden.findOne({ userId: id });
      if (warden) {
        // Warden sees complaints assigned to them or in their block
        const complaints = await Complaint.find({ 
          $or: [
            { assignedToId: warden._id },
            { status: 'PENDING' } // Simplification: showing pending to alert them
          ]
        })
        .sort({ updatedAt: -1 })
        .limit(5);

        notifications = complaints.map(c => ({
          _id: c._id,
          type: 'COMPLAINT',
          title: c.status === 'PENDING' ? 'New Complaint Near You' : 'Update on Assigned Complaint',
          message: `Complaint #${c._id.toString().slice(-6).toUpperCase()} status is ${c.status}`,
          time: c.updatedAt,
          link: '/warden/complaints'
        }));
      }
    }
    else if (role === 'STUDENT') {
      const student = await Student.findOne({ userId: id });
      if (student) {
        const complaints = await Complaint.find({ studentId: student._id })
          .sort({ updatedAt: -1 })
          .limit(3);
        const outpasses = await Outpass.find({ studentId: student._id })
          .sort({ updatedAt: -1 })
          .limit(3);

        notifications = [
          ...complaints.map(c => ({
            _id: c._id,
            type: 'COMPLAINT',
            title: 'Complaint Update',
            message: `Your complaint is now ${c.status}`,
            time: c.updatedAt,
            link: '/student/my-complaints'
          })),
          ...outpasses.map(o => ({
            _id: o._id,
            type: 'OUTPASS',
            title: 'Outpass Status',
            message: `Your outpass was ${o.status.toLowerCase()}`,
            time: o.updatedAt,
            link: '/student/my-outpasses'
          }))
        ];
      }
    }

    // Final sorting and capping
    notifications = notifications
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 10);

    res.json({ success: true, data: notifications });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
