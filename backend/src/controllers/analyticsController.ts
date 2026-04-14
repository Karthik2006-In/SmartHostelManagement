import { Request, Response } from 'express';
import Complaint from '../models/Complaint';
import Outpass from '../models/Outpass';
import Student from '../models/Student';
import User from '../models/User';

export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const last7Days = new Array(7).fill(0).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      return d;
    }).reverse();

    // 1. Weekly Activity Aggregation
    const weeklyComplaints = await Complaint.aggregate([
      { $match: { createdAt: { $gte: last7Days[0] } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      }
    ]);

    const weeklyOutpasses = await Outpass.aggregate([
      { $match: { createdAt: { $gte: last7Days[0] } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      }
    ]);

    // Map to labels and data
    const labels = last7Days.map(d => d.toLocaleDateString('en-US', { weekday: 'short' }));
    const dateStrings = last7Days.map(d => d.toISOString().split('T')[0]);

    const activeUsers = await User.countDocuments({ isActive: true });
    
    // 2. Outpass Destinations
    const destinations = await Outpass.aggregate([
      { $group: { _id: "$destination", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 3. Category Distribution
    const categories = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);

    // 4. Block Performance (Complaints per Block)
    const blockStats = await Complaint.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      { $group: { _id: "$student.blockWing", count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        weeklyActivity: {
          labels,
          complaints: dateStrings.map(ds => weeklyComplaints.find(wc => wc._id === ds)?.count || 0),
          outpasses: dateStrings.map(ds => weeklyOutpasses.find(wo => wo._id === ds)?.count || 0)
        },
        activeUsers,
        destinations: {
          labels: destinations.map(d => d._id || 'N/A'),
          counts: destinations.map(d => d.count)
        },
        categories: {
          labels: categories.map(c => c._id),
          counts: categories.map(c => c.count)
        },
        blockStats: {
          labels: blockStats.map(b => b._id || 'Unknown'),
          counts: blockStats.map(b => b.count)
        }
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
