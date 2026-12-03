import { Router } from 'express';
import { getFinancialHealth } from '../controllers/financialHealthController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth);
router.get('/', getFinancialHealth);

export default router;
