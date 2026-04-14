import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { getAnalytics } from '../controllers/analyticsController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

router.get('/', authenticate, authorize('MANAGEMENT'), asyncHandler(getAnalytics));

export default router;
