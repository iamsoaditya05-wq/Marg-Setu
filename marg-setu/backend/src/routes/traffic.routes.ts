import { Router } from 'express';
import { getTrafficAlerts, createTrafficAlert, updateTrafficAlert } from '../controllers/traffic.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getTrafficAlerts);
router.post('/', authenticate, authorize('ADMIN', 'MUNICIPAL_OFFICER'), createTrafficAlert);
router.patch('/:id', authenticate, authorize('ADMIN', 'MUNICIPAL_OFFICER'), updateTrafficAlert);

export default router;
