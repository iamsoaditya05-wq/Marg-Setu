import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = notifications.filter((n) => !n.readStatus).length;
    sendSuccess(res, { notifications, unreadCount }, 'Notifications fetched');
  } catch {
    sendError(res, 'Failed to fetch notifications', 500);
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    if (id === 'all') {
      await prisma.notification.updateMany({
        where: { userId: req.user!.userId, readStatus: false },
        data: { readStatus: true },
      });
    } else {
      await prisma.notification.update({
        where: { id, userId: req.user!.userId },
        data: { readStatus: true },
      });
    }
    sendSuccess(res, null, 'Marked as read');
  } catch {
    sendError(res, 'Failed to update notification', 500);
  }
};
