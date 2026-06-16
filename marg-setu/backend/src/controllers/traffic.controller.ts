import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getTrafficAlerts = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const alerts = await prisma.trafficAlert.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, alerts, 'Traffic alerts fetched');
  } catch {
    sendError(res, 'Failed to fetch traffic alerts', 500);
  }
};

export const createTrafficAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, latitude, longitude, address, severity, endsAt } = req.body;
    const alert = await prisma.trafficAlert.create({
      data: {
        title,
        description,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        severity: severity || 'MEDIUM',
        endsAt: endsAt ? new Date(endsAt) : null,
      },
    });
    sendSuccess(res, alert, 'Traffic alert created', 201);
  } catch {
    sendError(res, 'Failed to create traffic alert', 500);
  }
};

export const updateTrafficAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const alert = await prisma.trafficAlert.update({
      where: { id: req.params.id },
      data: req.body,
    });
    sendSuccess(res, alert, 'Traffic alert updated');
  } catch {
    sendError(res, 'Failed to update traffic alert', 500);
  }
};
