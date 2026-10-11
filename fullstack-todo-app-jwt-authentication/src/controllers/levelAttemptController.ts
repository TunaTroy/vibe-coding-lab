import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { LevelAttemptError, LevelAttemptService } from '../services/levelAttemptService';

const service = new LevelAttemptService();
const param = (value: string | string[]) => Array.isArray(value) ? value[0] : value;
const answerSchema = z.object({ questionId: z.string().min(1), answer: z.union([z.string(), z.number(), z.array(z.number())]) }).strict();

const handle = (fn: (req: Request) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: 'Unauthorized.' });
    return res.json(await fn(req));
  } catch (error) {
    if (error instanceof LevelAttemptError) return res.status(error.status).json({ message: error.message });
    if (error instanceof z.ZodError) return res.status(400).json({ message: 'Invalid answer.' });
    next(error);
  }
};

export const startLevelAttempt = handle(req => service.start(req.user!.id, param(req.params.id)));
export const getLevelAttempt = handle(req => service.get(req.user!.id, param(req.params.attemptId)));
export const getCompletedLevelAttempts = handle(req => service.completedHistory(req.user!.id, param(req.params.tenseId)));
export const saveLevelAnswer = handle(req => {
  const body = answerSchema.parse(req.body);
  return service.saveAnswer(req.user!.id, param(req.params.attemptId), body.questionId, body.answer);
});
export const submitLevelAttempt = handle(req => service.submit(req.user!.id, param(req.params.attemptId)));
