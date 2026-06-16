import { Router } from 'express';
import {
  createComplaint, getComplaints, getComplaintById,
  updateComplaintStatus, upvoteComplaint, addComment, getMapComplaints,
} from '../controllers/complaint.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.get('/map', getMapComplaints);
router.get('/', authenticate, getComplaints);
router.post('/', authenticate, upload.array('images', 5), createComplaint);
router.get('/:id', authenticate, getComplaintById);
router.patch('/:id/status', authenticate, authorize('MUNICIPAL_OFFICER', 'ADMIN'), updateComplaintStatus);
router.post('/:id/upvote', authenticate, upvoteComplaint);
router.post('/:id/comments', authenticate, addComment);

export default router;
