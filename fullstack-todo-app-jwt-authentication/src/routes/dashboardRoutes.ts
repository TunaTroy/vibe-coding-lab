import { Router } from 'express';
import { buyFreeze, checkIn, claimMilestone, getDashboard } from '../controllers/dashboardController';
import { requireAuth } from '../middleware/requireAuth';

export const dashboardRoutes = Router();
dashboardRoutes.get('/dashboard', requireAuth, getDashboard);
dashboardRoutes.post('/streak/check-in', requireAuth, checkIn);
dashboardRoutes.post('/streak/freeze/buy', requireAuth, buyFreeze);
dashboardRoutes.post('/milestones/:milestoneId/claim', requireAuth, claimMilestone);
