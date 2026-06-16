import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth.middleware';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, ward, role } = req.body;

    if (!name || !email || !password) {
      sendError(res, 'Name, email and password are required', 400);
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      sendError(res, 'Email already registered', 409);
      return;
    }

    const hashed = await bcrypt.hash(password, 12);

    // Only allow citizen self-registration; admin creates officers
    const allowedRole = role === 'CITIZEN' ? 'CITIZEN' : 'CITIZEN';

    const user = await prisma.user.create({
      data: { name, email, password: hashed, phone, ward, role: allowedRole },
      select: { id: true, name: true, email: true, role: true, phone: true, ward: true, rewardPoints: true, createdAt: true },
    });

    const accessToken = generateAccessToken({ userId: user.id, role: user.role, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, role: user.role, email: user.email });

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    sendSuccess(res, { user, accessToken, refreshToken }, 'Registration successful', 201);
  } catch (err) {
    sendError(res, 'Registration failed', 500);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'Email and password are required', 400);
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    const accessToken = generateAccessToken({ userId: user.id, role: user.role, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, role: user.role, email: user.email });

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    const { password: _, ...userWithoutPass } = user;
    sendSuccess(res, { user: userWithoutPass, accessToken, refreshToken }, 'Login successful');
  } catch {
    sendError(res, 'Login failed', 500);
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) { sendError(res, 'Refresh token required', 400); return; }

    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.expiresAt < new Date()) {
      sendError(res, 'Invalid or expired refresh token', 401);
      return;
    }

    const decoded = verifyRefreshToken(token);
    const accessToken = generateAccessToken({
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    });

    sendSuccess(res, { accessToken }, 'Token refreshed');
  } catch {
    sendError(res, 'Token refresh failed', 401);
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      await prisma.refreshToken.deleteMany({ where: { token } });
    }
    sendSuccess(res, null, 'Logged out successfully');
  } catch {
    sendError(res, 'Logout failed', 500);
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, name: true, email: true, role: true,
        phone: true, ward: true, avatar: true,
        rewardPoints: true, createdAt: true,
        _count: { select: { complaints: true } },
      },
    });
    if (!user) { sendError(res, 'User not found', 404); return; }
    sendSuccess(res, user, 'User fetched');
  } catch {
    sendError(res, 'Failed to fetch user', 500);
  }
};
