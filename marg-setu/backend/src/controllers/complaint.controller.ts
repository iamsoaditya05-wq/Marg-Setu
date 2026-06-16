import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/apiResponse';
import { uploadMultipleImages } from '../services/upload.service';
import { createNotification, notifyOfficers } from '../services/notification.service';
import { calculateAIPriority, detectCategoryFromDescription } from '../utils/aiEngine';
import { getIO } from '../socket';

export const createComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, severity, latitude, longitude, address, ward } = req.body;

    if (!title || !description || !latitude || !longitude) {
      sendError(res, 'Title, description and location are required', 400);
      return;
    }

    const files = req.files as Express.Multer.File[];
    let imageUrls: string[] = [];
    if (files?.length) {
      imageUrls = await uploadMultipleImages(files, 'complaints');
    }

    const detectedCategory = category || detectCategoryFromDescription(description, title);
    const sev = severity || 'MEDIUM';

    const aiResult = calculateAIPriority({
      severity: sev,
      upvoteCount: 0,
      category: detectedCategory,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
    });

    const complaint = await prisma.complaint.create({
      data: {
        title,
        description,
        category: detectedCategory,
        severity: sev,
        priority: aiResult.priority,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        ward,
        images: JSON.stringify(imageUrls),
        aiScore: aiResult.score,
        aiCategory: aiResult.reasoning,
        userId: req.user!.userId,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    await prisma.user.update({
      where: { id: req.user!.userId },
      data: { rewardPoints: { increment: 10 } },
    });

    await notifyOfficers(
      'New Complaint Submitted',
      `${title} reported in ${ward || address || 'Bhopal'}`,
      'NEW_COMPLAINT'
    );

    const io = getIO();
    if (io) io.emit('newComplaint', complaint);

    sendSuccess(res, { ...complaint, images: JSON.parse(complaint.images) }, 'Complaint submitted successfully', 201);
  } catch (err) {
    console.error(err);
    sendError(res, 'Failed to submit complaint', 500);
  }
};

export const getComplaints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      page = '1', limit = '10', status, category, severity,
      ward, sortBy = 'createdAt', sortOrder = 'desc',
    } = req.query as Record<string, string>;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (severity) where.severity = severity;
    if (ward) where.ward = { contains: ward };
    if (req.user?.role === 'CITIZEN') where.userId = req.user.userId;

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          officer: { select: { id: true, name: true } },
          _count: { select: { comments: true, upvotes: true } },
        },
      }),
      prisma.complaint.count({ where }),
    ]);

    const parsed = complaints.map((c) => ({ ...c, images: safeParseJSON(c.images) }));
    sendPaginated(res, parsed, total, pageNum, limitNum);
  } catch (err) {
    console.error(err);
    sendError(res, 'Failed to fetch complaints', 500);
  }
};

export const getComplaintById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, avatar: true, ward: true } },
        officer: { select: { id: true, name: true } },
        comments: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
        },
        updates: { orderBy: { createdAt: 'desc' } },
        _count: { select: { upvotes: true } },
      },
    });

    if (!complaint) { sendError(res, 'Complaint not found', 404); return; }
    await prisma.complaint.update({ where: { id }, data: { viewCount: { increment: 1 } } });
    sendSuccess(res, { ...complaint, images: safeParseJSON(complaint.images) }, 'Complaint fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch complaint', 500);
  }
};

export const updateComplaintStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, message, assignedTo } = req.body;

    if (!status) { sendError(res, 'Status is required', 400); return; }

    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) { sendError(res, 'Complaint not found', 404); return; }

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status,
        ...(assignedTo && { assignedTo }),
        ...(status === 'RESOLVED' && { resolvedAt: new Date() }),
      },
    });

    if (message) {
      await prisma.complaintUpdate.create({
        data: { complaintId: id, message, status, images: '[]' },
      });
    }

    await createNotification(
      complaint.userId,
      'Complaint Status Updated',
      `Your complaint "${complaint.title}" status changed to ${status}`,
      'COMPLAINT_UPDATE',
      { complaintId: id, status }
    );

    const io = getIO();
    if (io) io.to(`user:${complaint.userId}`).emit('complaintUpdated', updated);

    sendSuccess(res, updated, 'Complaint updated');
  } catch (err) {
    sendError(res, 'Failed to update complaint', 500);
  }
};

export const upvoteComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const existing = await prisma.upvote.findUnique({
      where: { userId_complaintId: { userId, complaintId: id } },
    });

    if (existing) {
      await prisma.upvote.delete({ where: { userId_complaintId: { userId, complaintId: id } } });
      await prisma.complaint.update({ where: { id }, data: { upvoteCount: { decrement: 1 } } });
      sendSuccess(res, { upvoted: false }, 'Upvote removed');
      return;
    }

    await prisma.upvote.create({ data: { userId, complaintId: id } });
    await prisma.complaint.update({ where: { id }, data: { upvoteCount: { increment: 1 } } });
    sendSuccess(res, { upvoted: true }, 'Complaint upvoted');
  } catch (err) {
    sendError(res, 'Failed to upvote', 500);
  }
};

export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content) { sendError(res, 'Comment content is required', 400); return; }
    const comment = await prisma.comment.create({
      data: { content, userId: req.user!.userId, complaintId: id },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    sendSuccess(res, comment, 'Comment added', 201);
  } catch {
    sendError(res, 'Failed to add comment', 500);
  }
};

export const getMapComplaints = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { status: { not: 'RESOLVED' } },
      select: {
        id: true, title: true, category: true, severity: true,
        status: true, latitude: true, longitude: true, address: true,
        upvoteCount: true, createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    sendSuccess(res, complaints, 'Map complaints fetched');
  } catch {
    sendError(res, 'Failed to fetch map data', 500);
  }
};

function safeParseJSON(val: string): unknown {
  try { return JSON.parse(val); } catch { return []; }
}
