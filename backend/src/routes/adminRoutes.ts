import { Router } from 'express';
import {
  createAdminAdvisor,
  createAdminArticle,
  deleteAdminAdvisor,
  deleteAdminArticle,
  getAdminStats,
  listAdminAdvisors,
  listAdminArticles,
  listAdminBookings,
  listAdminUsers,
  updateAdminAdvisor,
  updateAdminArticle,
  updateAdminBookingStatus,
} from '../controllers/adminController.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/stats', getAdminStats);
router.get('/users', listAdminUsers);

router.get('/articles', listAdminArticles);
router.post('/articles', createAdminArticle);
router.put('/articles/:id', updateAdminArticle);
router.delete('/articles/:id', deleteAdminArticle);

router.get('/advisors', listAdminAdvisors);
router.post('/advisors', createAdminAdvisor);
router.put('/advisors/:id', updateAdminAdvisor);
router.delete('/advisors/:id', deleteAdminAdvisor);

router.get('/bookings', listAdminBookings);
router.patch('/bookings/:id', updateAdminBookingStatus);

export default router;
