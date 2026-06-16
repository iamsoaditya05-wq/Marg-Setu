import { Router } from 'express';
import { getPollutionReports, createPollutionReport, getPollutionHeatmap } from '../controllers/pollution.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.get('/heatmap', getPollutionHeatmap);
router.get('/', authenticate, getPollutionReports);
router.post('/', authenticate, upload.array('images', 3), createPollutionReport);

export default router;
