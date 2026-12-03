import { Router } from 'express';
import { listAdvisors } from '../controllers/advisorBookingController.ts';

const router = Router();
router.get('/', listAdvisors);

export default router;
