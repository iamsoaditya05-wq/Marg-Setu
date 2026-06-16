import { Router } from 'express';
import { getProjects, getProjectById, createProject, updateProject } from '../controllers/project.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', authenticate, authorize('ADMIN', 'MUNICIPAL_OFFICER'), createProject);
router.patch('/:id', authenticate, authorize('ADMIN', 'MUNICIPAL_OFFICER', 'CONTRACTOR'), updateProject);

export default router;
