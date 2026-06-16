import prisma from '../config/prisma';
import { getIO } from '../socket';
import { logger } from '../utils/logger';

export const createNotification = async (
  userId: string,
  title: string,
  message: string,
  type = 'INFO',
  data?: object
) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        data: data ? JSON.stringify(data) : null,
      },
    });

    const io = getIO();
    if (io) io.to(`user:${userId}`).emit('notification', notification);

    return notification;
  } catch (error) {
    logger.error('Failed to create notification:', error);
  }
};

export const notifyOfficers = async (
  title: string,
  message: string,
  type = 'INFO'
) => {
  try {
    const officers = await prisma.user.findMany({
      where: { role: { in: ['MUNICIPAL_OFFICER', 'ADMIN'] }, isActive: true },
      select: { id: true },
    });

    if (officers.length === 0) return;

    await prisma.notification.createMany({
      data: officers.map((o) => ({ userId: o.id, title, message, type })),
    });

    const io = getIO();
    if (io) io.to('officers').emit('newComplaint', { title, message });
  } catch (error) {
    logger.error('Failed to notify officers:', error);
  }
};
