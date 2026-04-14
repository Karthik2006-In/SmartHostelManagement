import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import {
  createComplaint, getMyComplaints, getAllComplaintsWarden,
  getAllComplaintsManagement, updateComplaintStatus,
} from '../controllers/complaintController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), asyncHandler(createComplaint));
router.get('/my', authenticate, authorize('STUDENT'), asyncHandler(getMyComplaints));
router.get('/warden', authenticate, authorize('WARDEN'), asyncHandler(getAllComplaintsWarden));
router.patch('/:id/status', authenticate, authorize('WARDEN', 'MANAGEMENT'), asyncHandler(updateComplaintStatus));
router.get('/management', authenticate, authorize('MANAGEMENT'), asyncHandler(getAllComplaintsManagement));

export default router;
