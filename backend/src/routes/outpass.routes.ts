import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import {
  applyOutpass, getMyOutpasses, getPendingOutpasses, getApprovedOutpasses,
  getAllOutpasses, updateOutpassStatus, verifyQRCode,
} from '../controllers/outpassController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), asyncHandler(applyOutpass));
router.get('/my', authenticate, authorize('STUDENT'), asyncHandler(getMyOutpasses));
router.get('/pending', authenticate, authorize('WARDEN'), asyncHandler(getPendingOutpasses));
router.get('/approved', authenticate, authorize('WARDEN'), asyncHandler(getApprovedOutpasses));
router.patch('/:id/status', authenticate, authorize('WARDEN'), asyncHandler(updateOutpassStatus));
router.get('/all', authenticate, authorize('MANAGEMENT'), asyncHandler(getAllOutpasses));
router.post('/verify-qr', asyncHandler(verifyQRCode));

export default router;
