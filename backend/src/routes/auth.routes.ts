import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { login, registerStudent, registerWarden, registerManagement, getMe } from '../controllers/authController';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Wrap async handlers for Express compatibility
const asyncHandler = (fn: (req: any, res: Response, next?: NextFunction) => Promise<void>): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

router.post('/login', asyncHandler(login));
router.post('/register/student', asyncHandler(registerStudent));
router.post('/register/warden', asyncHandler(registerWarden));
router.post('/register/management', asyncHandler(registerManagement));
router.get('/me', authenticate, asyncHandler(getMe));

export default router;
