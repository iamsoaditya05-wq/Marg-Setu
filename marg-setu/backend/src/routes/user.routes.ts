import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { uploadToCloudinary } from '../services/upload.service';
import { AuthRequest } from '../middleware/auth.middleware';

const router = Router();

router.get('/leaderboard', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'CITIZEN', isActive: true },
      select: {
        id: true, name: true, avatar: true, ward: true, rewardPoints: true,
        _count: { select: { complaints: true } },
      },
      orderBy: { rewardPoints: 'desc' },
      take: 20,
    });
    sendSuccess(res, users, 'Leaderboard fetched');
  } catch {
    sendError(res, 'Failed to fetch leaderboard', 500);
  }
});

router.patch('/me', authenticate, upload.single('avatar'), async (req: AuthRequest, res) => {
  try {
    const { name, phone, ward } = req.body;
    const data: Record<string, unknown> = {};
    if (name) data.name = name;
    if (phone) data.phone = phone;
    if (ward) data.ward = ward;

    if (req.file) {
      data.avatar = await uploadToCloudinary(req.file.buffer, 'avatars');
    }

    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data,
      select: { id: true, name: true, email: true, role: true, phone: true, ward: true, avatar: true, rewardPoints: true },
    });

    sendSuccess(res, user, 'Profile updated');
  } catch {
    sendError(res, 'Failed to update profile', 500);
  }
});

export default router;
