import { Router } from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/userController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth);
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);

export default router;
