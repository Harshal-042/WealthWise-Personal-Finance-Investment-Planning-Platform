import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  listUserBookings,
} from '../controllers/advisorBookingController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth);
router.get('/', listUserBookings);
router.post('/', createBooking);
router.patch('/:id/cancel', cancelBooking);

export default router;
