import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import * as questions from '../services/questionAuthoringService';
import { createQuestionSchema, editQuestionSchema, questionIdSchema, questionListSchema, rejectQuestionSchema, versionSchema } from '../validators/questionAuthoringValidators';

type Actor = NonNullable<Request['user']>;
const questionId = (req: Request) => questionIdSchema.parse(req.params).id;

const handle = (action: (actor: Actor, req: Request) => Promise<unknown>, status = 200) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(status).json(await action(req.user!, req));
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: 'Invalid question request.', errors: error.flatten().fieldErrors });
      }
      if (error instanceof questions.QuestionAuthoringError) {
        return res.status(error.status).json({ message: error.message });
      }
      next(error);
    }
  };

export const list = handle((actor, req) => questions.listQuestions(actor, questionListSchema.parse(req.query)));
export const detail = handle((actor, req) => questions.getQuestion(actor, questionId(req)));
export const create = handle((actor, req) => questions.createQuestion(actor, createQuestionSchema.parse(req.body)), 201);
export const edit = handle((actor, req) => questions.editQuestion(actor, questionId(req), editQuestionSchema.parse(req.body)));
export const submit = handle((actor, req) => questions.submitQuestion(actor, questionId(req), versionSchema.parse(req.body).version));
export const publish = handle((actor, req) => questions.publishQuestion(actor, questionId(req), versionSchema.parse(req.body).version));
export const reject = handle((actor, req) => {
  const { version, reason } = rejectQuestionSchema.parse(req.body);
  return questions.rejectQuestion(actor, questionId(req), version, reason);
});
export const archive = handle((actor, req) => questions.archiveQuestion(actor, questionId(req), versionSchema.parse(req.body).version));
