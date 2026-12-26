import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { requireCurrentRole, requireRole } from '../middleware/requireRole';
import { Role } from '@prisma/client';
import * as controller from '../controllers/teacherQuestionController';

const router = Router();

router.get('/test', requireAuth, requireRole(Role.ADMIN), (req, res) => {
  res.status(200).json({ message: 'Admin access granted.' });
});
router.use('/questions', requireAuth, requireCurrentRole(Role.ADMIN));
router.post('/questions/:id/publish', controller.publish);
router.post('/questions/:id/reject', controller.reject);
router.post('/questions/:id/archive', controller.archive);

export default router;
