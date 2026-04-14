import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { getSetting, upsertSetting } from '../controllers/settingsController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const router = Router();

router.get('/:key', asyncHandler(getSetting));
router.put('/:key', authenticate, authorize('MANAGEMENT'), asyncHandler(upsertSetting));

export default router;
