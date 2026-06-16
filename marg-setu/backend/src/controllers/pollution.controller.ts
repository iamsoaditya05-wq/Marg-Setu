import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/apiResponse';
import { uploadMultipleImages } from '../services/upload.service';

export const getPollutionReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20', type, status } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (status) where.status = status;

    const [reports, total] = await Promise.all([
      prisma.pollutionReport.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pollutionReport.count({ where }),
    ]);
    sendPaginated(res, reports, total, pageNum, limitNum);
  } catch {
    sendError(res, 'Failed to fetch pollution reports', 500);
  }
};

export const createPollutionReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, latitude, longitude, address, ward, aqiLevel, pm25, pm10, co2, notes } = req.body;
    const files = req.files as Express.Multer.File[];
    let imageUrls: string[] = [];
    if (files?.length) imageUrls = await uploadMultipleImages(files, 'pollution');

    const report = await prisma.pollutionReport.create({
      data: {
        type,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        ward,
        aqiLevel: aqiLevel ? parseInt(aqiLevel) : null,
        pm25: pm25 ? parseFloat(pm25) : null,
        pm10: pm10 ? parseFloat(pm10) : null,
        co2: co2 ? parseFloat(co2) : null,
        notes,
        images: JSON.stringify(imageUrls),
        userId: req.user!.userId,
      },
    });
    sendSuccess(res, report, 'Pollution report submitted', 201);
  } catch {
    sendError(res, 'Failed to submit pollution report', 500);
  }
};

export const getPollutionHeatmap = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = await prisma.pollutionReport.findMany({
      where: { status: 'ACTIVE' },
      select: { latitude: true, longitude: true, aqiLevel: true, type: true, address: true },
    });
    sendSuccess(res, data, 'Heatmap data fetched');
  } catch {
    sendError(res, 'Failed to fetch heatmap data', 500);
  }
};
