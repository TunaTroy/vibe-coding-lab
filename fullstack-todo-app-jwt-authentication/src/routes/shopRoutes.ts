import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../middleware/requireAuth';
import { requireCurrentRole } from '../middleware/requireRole';
import * as controller from '../controllers/shopController';

export const shopRoutes = Router();

shopRoutes.use(requireAuth, requireCurrentRole(Role.STUDENT));
shopRoutes.get('/items', controller.studentCatalog);
shopRoutes.post('/redemptions', controller.requestRedemption);
shopRoutes.get('/redemptions', controller.studentHistory);
shopRoutes.get('/redemptions/:id', controller.studentDetail);
shopRoutes.post('/redemptions/:id/cancel', controller.cancelRedemption);
