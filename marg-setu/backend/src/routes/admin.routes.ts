import { Router } from 'express';
import { getUsers, createUser, updateUser, getDepartments, getLeaderboard } from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/users', getUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.get('/departments', getDepartments);
router.get('/leaderboard', getLeaderboard);

export default router;
