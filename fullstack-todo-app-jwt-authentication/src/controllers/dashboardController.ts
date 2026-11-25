import { NextFunction, Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { DashboardError, DashboardService } from '../services/dashboardService';

const service = new DashboardService();
const purchase = z.object({ requestId: z.string().uuid() }).strict();
const milestone = z.object({ milestoneId: z.string().regex(/^(streak|level)-\d{1,3}$/) });
const leaderboard = z.object({ period: z.enum(['week', 'month']), metric: z.enum(['xp', 'time']) });

function handle(operation: (userId: string, request: Request) => Promise<unknown>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });
    res.setHeader('Cache-Control', 'private, no-store');
    try {
      return res.status(200).json(await operation(req.user.id, req));
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.', errors: error.flatten().fieldErrors });
      if (error instanceof DashboardError) return res.status(error.status).json({ message: error.message });
      next(error);
    }
  };
}

export const getDashboard = handle(userId => service.getDashboard(userId));
export const checkIn = handle(userId => service.checkIn(userId));
export const buyFreeze = handle((userId, req) => service.buyFreeze(userId, purchase.parse(req.body).requestId));
export const claimMilestone = handle((userId, req) => service.claimMilestone(userId, milestone.parse(req.params).milestoneId));
const getLeaderboard = handle(async (userId, req) => {
  const query = leaderboard.parse(req.query);
  return { players: await service.getLeaderboard(userId, query.period, query.metric) };
});

export function getPeriodLeaderboard(req: Request, res: Response, next: NextFunction) {
  const { period, metric } = req.query;
  if (metric === 'coin' || (period === undefined && metric === undefined)) return next();
  return getLeaderboard(req, res, next);
}
