import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { getAllUsers, toggleUserStatus, deleteUser, resetPassword, updateUser } from '../controllers/userController';
import { registerStudent, registerWarden, registerManagement } from '../controllers/authController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

// All routes require MANAGEMENT auth
router.get('/', authenticate, authorize('MANAGEMENT'), asyncHandler(getAllUsers));
router.put('/:id', authenticate, authorize('MANAGEMENT'), asyncHandler(updateUser));
router.patch('/:id/toggle-status', authenticate, authorize('MANAGEMENT'), asyncHandler(toggleUserStatus));
router.delete('/:id', authenticate, authorize('MANAGEMENT'), asyncHandler(deleteUser));
router.patch('/:id/reset-password', authenticate, authorize('MANAGEMENT'), asyncHandler(resetPassword));

// Create users (reuse registration controllers)
router.post('/create/student', authenticate, authorize('MANAGEMENT'), asyncHandler(registerStudent));
router.post('/create/warden', authenticate, authorize('MANAGEMENT'), asyncHandler(registerWarden));
router.post('/create/management', authenticate, authorize('MANAGEMENT'), asyncHandler(registerManagement));

export default router;
