import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth } from '../middleware/requireAuth';
import { requireCurrentRole } from '../middleware/requireRole';
import * as controller from '../controllers/shopController';

export const adminShopRoutes = Router();

adminShopRoutes.use(requireAuth, requireCurrentRole(Role.ADMIN));
adminShopRoutes.get('/items', controller.adminCatalog);
adminShopRoutes.post('/items', controller.createItem);
adminShopRoutes.patch('/items/:id', controller.editItem);
adminShopRoutes.get('/redemptions', controller.adminQueue);
adminShopRoutes.get('/redemptions/:id', controller.adminDetail);
adminShopRoutes.post('/redemptions/:id/approve', controller.decide('approve'));
adminShopRoutes.post('/redemptions/:id/reject', controller.decide('reject'));
adminShopRoutes.post('/redemptions/:id/fulfill', controller.decide('fulfill'));
adminShopRoutes.get('/summary', controller.adminSummary);
