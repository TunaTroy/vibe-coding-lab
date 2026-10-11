import { Router } from 'express';
import { Request, Response, NextFunction } from 'express';
import { LevelController } from '../controllers/levelController';
import { requireAuth } from '../middleware/requireAuth';
import { LevelRepository } from '../repositories/levelRepository';
import { LevelService } from '../services/levelService';
import { getCompletedLevelAttempts, getLevelAttempt, saveLevelAnswer, startLevelAttempt, submitLevelAttempt } from '../controllers/levelAttemptController';

const router = Router();
const levelController = new LevelController(new LevelService(new LevelRepository()));
const teachingOnly = (_req: Request, res: Response, next: NextFunction) => {
  if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK === 'true') return next();
  return res.status(410).json({ message: 'Use level attempts.' });
};

router.get('/first', requireAuth, levelController.getFirstLevel);
router.get('/', requireAuth, levelController.getAllLevels);
router.get('/attempts/completed/:tenseId', requireAuth, getCompletedLevelAttempts);
router.get('/attempts/:attemptId', requireAuth, getLevelAttempt);
router.put('/attempts/:attemptId/answers', requireAuth, saveLevelAnswer);
router.post('/attempts/:attemptId/submit', requireAuth, submitLevelAttempt);
router.post('/:id/attempts', requireAuth, startLevelAttempt);
router.get('/:id/questions', requireAuth, teachingOnly, levelController.getLevelQuestions);
router.post('/:id/submit', requireAuth, teachingOnly, levelController.submitLevel);

export default router;
