import { Router } from 'express';
import {
  generateRecommendation,
  getLatestRecommendation,
  getRecommendationHistory,
} from '../controllers/recommendationController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth);
router.post('/generate', generateRecommendation);
router.get('/latest', getLatestRecommendation);
router.get('/history', getRecommendationHistory);

export default router;
