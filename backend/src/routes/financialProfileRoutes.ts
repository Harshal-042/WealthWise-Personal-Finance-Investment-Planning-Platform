import { Router } from 'express';
import {
  getFinancialProfile,
  upsertFinancialProfile,
} from '../controllers/financialProfileController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth);
router.get('/', getFinancialProfile);
router.put('/', upsertFinancialProfile);

export default router;
