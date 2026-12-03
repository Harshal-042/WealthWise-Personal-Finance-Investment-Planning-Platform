import { Router } from 'express';
import {
  compoundCalculator,
  fdCalculator,
  sipCalculator,
} from '../controllers/calculatorController.ts';

const router = Router();
router.post('/sip', sipCalculator);
router.post('/fd', fdCalculator);
router.post('/compound', compoundCalculator);

export default router;
