import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/apiResponse';

export const getProjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '10', status, ward } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (ward) where.ward = { contains: ward, mode: 'insensitive' };

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where, skip, take: limitNum,
        include: { milestones: { orderBy: { dueDate: 'asc' } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.project.count({ where }),
    ]);

    sendPaginated(res, projects, total, pageNum, limitNum);
  } catch {
    sendError(res, 'Failed to fetch projects', 500);
  }
};

export const getProjectById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: { milestones: { orderBy: { dueDate: 'asc' } } },
    });
    if (!project) { sendError(res, 'Project not found', 404); return; }
    sendSuccess(res, project, 'Project fetched');
  } catch {
    sendError(res, 'Failed to fetch project', 500);
  }
};

export const createProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { projectName, description, contractor, contractorContact, budget, startDate, endDate, latitude, longitude, address, ward, milestones } = req.body;

    const project = await prisma.project.create({
      data: {
        projectName, description, contractor, contractorContact,
        budget: parseFloat(budget), startDate: new Date(startDate),
        endDate: new Date(endDate), latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        address, ward,
        milestones: milestones?.length ? { create: milestones } : undefined,
      },
      include: { milestones: true },
    });

    sendSuccess(res, project, 'Project created', 201);
  } catch {
    sendError(res, 'Failed to create project', 500);
  }
};

export const updateProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { progress, status, ...rest } = req.body;
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        ...rest,
        ...(progress !== undefined && { progress: parseInt(progress) }),
        ...(status && { status }),
      },
    });
    sendSuccess(res, project, 'Project updated');
  } catch {
    sendError(res, 'Failed to update project', 500);
  }
};
