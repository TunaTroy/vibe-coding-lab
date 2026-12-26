import { Router } from 'express';
import { Role } from '@prisma/client';
import * as controller from '../controllers/teacherQuestionController';
import { requireAuth } from '../middleware/requireAuth';
import { requireCurrentRole } from '../middleware/requireRole';

export const teacherQuestionRoutes = Router();
const read = requireCurrentRole(Role.TEACHER, Role.ADMIN);
const write = requireCurrentRole(Role.TEACHER);

teacherQuestionRoutes.use('/questions', requireAuth);
teacherQuestionRoutes.get('/questions', read, controller.list);
teacherQuestionRoutes.get('/questions/:id', read, controller.detail);
teacherQuestionRoutes.post('/questions', write, controller.create);
teacherQuestionRoutes.put('/questions/:id', write, controller.edit);
teacherQuestionRoutes.post('/questions/:id/submit', write, controller.submit);
