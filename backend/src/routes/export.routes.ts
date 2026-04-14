import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { exportStudents, exportComplaints, exportOutpasses, exportAuditLogs, exportAll } from '../controllers/exportController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

router.get('/students', authenticate, authorize('MANAGEMENT', 'SECURITY'), asyncHandler(exportStudents));
router.get('/complaints', authenticate, authorize('MANAGEMENT'), asyncHandler(exportComplaints));
router.get('/outpasses', authenticate, authorize('MANAGEMENT', 'SECURITY'), asyncHandler(exportOutpasses));
router.get('/audit-logs', authenticate, authorize('MANAGEMENT'), asyncHandler(exportAuditLogs));
router.get('/all', authenticate, authorize('MANAGEMENT'), asyncHandler(exportAll));

export default router;
