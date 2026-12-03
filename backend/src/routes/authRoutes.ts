import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  adminClaim,
  adminStatus,
  demoUserSession,
  login,
  me,
  register,
} from '../controllers/authController.ts';
import { requireAuth } from '../middleware/auth.ts';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts. Please try again shortly.' },
});

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/demo-user', authLimiter, demoUserSession);
router.get('/me', requireAuth, me);
router.get('/admin-status', adminStatus);
router.post('/admin-claim', authLimiter, adminClaim);

export default router;
