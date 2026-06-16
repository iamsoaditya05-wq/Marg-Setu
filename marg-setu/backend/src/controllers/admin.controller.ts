import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/apiResponse';
import bcrypt from 'bcryptjs';

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20', role, search } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const where: Record<string, unknown> = {};
    if (role) where.role = role;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, skip: (pageNum - 1) * limitNum, take: limitNum,
        select: {
          id: true, name: true, email: true, role: true, phone: true,
          ward: true, rewardPoints: true, isActive: true, createdAt: true,
          _count: { select: { complaints: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    sendPaginated(res, users, total, pageNum, limitNum);
  } catch {
    sendError(res, 'Failed to fetch users', 500);
  }
};

export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, phone, ward } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) { sendError(res, 'Email already exists', 409); return; }
    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role, phone, ward },
      select: { id: true, name: true, email: true, role: true },
    });
    sendSuccess(res, user, 'User created', 201);
  } catch {
    sendError(res, 'Failed to create user', 500);
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { password, ...rest } = req.body;
    const data: Record<string, unknown> = { ...rest };
    if (password) data.password = await bcrypt.hash(password, 12);

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    sendSuccess(res, user, 'User updated');
  } catch {
    sendError(res, 'Failed to update user', 500);
  }
};

export const getDepartments = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const departments = await prisma.department.findMany({ orderBy: { name: 'asc' } });
    sendSuccess(res, departments, 'Departments fetched');
  } catch {
    sendError(res, 'Failed to fetch departments', 500);
  }
};

export const getLeaderboard = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'CITIZEN', isActive: true },
      select: { id: true, name: true, avatar: true, ward: true, rewardPoints: true,
        _count: { select: { complaints: true } } },
      orderBy: { rewardPoints: 'desc' },
      take: 20,
    });
    sendSuccess(res, users, 'Leaderboard fetched');
  } catch {
    sendError(res, 'Failed to fetch leaderboard', 500);
  }
};
