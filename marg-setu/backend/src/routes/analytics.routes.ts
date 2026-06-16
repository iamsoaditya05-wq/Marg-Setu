import { Router } from 'express';
import { getDashboardStats, getPollutionTrends } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/dashboard', authenticate, getDashboardStats);
router.get('/pollution', authenticate, getPollutionTrends);

export default router;
