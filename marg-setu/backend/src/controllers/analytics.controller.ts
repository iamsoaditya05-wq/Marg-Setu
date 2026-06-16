import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getDashboardStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [
      totalComplaints, resolvedComplaints, pendingComplaints, inProgressComplaints,
      totalUsers, totalProjects, totalPollutionReports, activeAlerts,
      categoryBreakdown, severityBreakdown, weeklyTrend,
    ] = await Promise.all([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: 'RESOLVED' } }),
      prisma.complaint.count({ where: { status: 'PENDING' } }),
      prisma.complaint.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.project.count(),
      prisma.pollutionReport.count(),
      prisma.trafficAlert.count({ where: { isActive: true } }),
      prisma.complaint.groupBy({ by: ['category'], _count: { id: true } }),
      prisma.complaint.groupBy({ by: ['severity'], _count: { id: true } }),
      // Last 7 days complaints
      Promise.all(
        Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const start = new Date(date.setHours(0, 0, 0, 0));
          const end = new Date(date.setHours(23, 59, 59, 999));
          return prisma.complaint.count({
            where: { createdAt: { gte: start, lte: end } },
          }).then((count) => ({
            date: start.toISOString().split('T')[0],
            count,
          }));
        })
      ),
    ]);

    // Average resolution time (days)
    const resolvedWithTime = await prisma.complaint.findMany({
      where: { status: 'RESOLVED', resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
    });

    const avgResolutionTime = resolvedWithTime.length
      ? resolvedWithTime.reduce((acc, c) => {
          const diff = (c.resolvedAt!.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24);
          return acc + diff;
        }, 0) / resolvedWithTime.length
      : 0;

    // Top wards by complaints
    const wardBreakdown = await prisma.complaint.groupBy({
      by: ['ward'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });

    sendSuccess(res, {
      overview: {
        totalComplaints,
        resolvedComplaints,
        pendingComplaints,
        inProgressComplaints,
        resolutionRate: totalComplaints ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0,
        avgResolutionTime: Math.round(avgResolutionTime * 10) / 10,
        totalUsers,
        totalProjects,
        totalPollutionReports,
        activeAlerts,
      },
      categoryBreakdown: categoryBreakdown.map((c) => ({ category: c.category, count: c._count.id })),
      severityBreakdown: severityBreakdown.map((s) => ({ severity: s.severity, count: s._count.id })),
      weeklyTrend: weeklyTrend.reverse(),
      wardBreakdown: wardBreakdown.map((w) => ({ ward: w.ward || 'Unknown', count: w._count.id })),
    }, 'Dashboard stats fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch analytics', 500);
  }
};

export const getPollutionTrends = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reports = await prisma.pollutionReport.findMany({
      select: {
        type: true, aqiLevel: true, pm25: true, pm10: true,
        co2: true, latitude: true, longitude: true, address: true, ward: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const avgAQI = reports.reduce((sum, r) => sum + (r.aqiLevel || 0), 0) / (reports.length || 1);

    sendSuccess(res, { reports, avgAQI: Math.round(avgAQI) }, 'Pollution trends fetched');
  } catch {
    sendError(res, 'Failed to fetch pollution trends', 500);
  }
};
