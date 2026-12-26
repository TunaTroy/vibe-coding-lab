import { QuestionDifficulty, QuestionStatus } from '@prisma/client';
import { z } from 'zod';
import { FILL_BLANK_POLICY, normalizeFillBlankAnswer, validFillBlankPolicy } from '../services/fillBlankGrading';

const text = (max: number) => z.string().trim().min(1).max(max);
const id = text(64);
const explanation = text(2000);
const index = z.number().int().nonnegative();
const distinctText = (values: string[]) => new Set(values.map(normalizeFillBlankAnswer)).size === values.length;
const distinctIndices = (values: number[]) => new Set(values).size === values.length;
const choices = z.array(text(400)).length(4).refine(distinctText, 'Choices must be distinct.');
const shared = { prompt: text(500), difficulty: z.nativeEnum(QuestionDifficulty) };

export const questionContentSchema = z.discriminatedUnion('type', [
  z.object({ ...shared, type: z.literal('MULTIPLE_CHOICE'),
    payload: z.object({ options: choices, explanation }).strict(),
    correctAnswer: index.max(3),
  }).strict(),
  z.object({ ...shared, type: z.literal('FILL_BLANK'),
    payload: z.object({ sentence: text(500), acceptedAnswers: z.array(text(200)).min(1).max(8),
      metadata: z.object({ gradingPolicy: z.literal(FILL_BLANK_POLICY) }).strict().optional(), explanation,
    }).strict(),
    correctAnswer: text(200),
  }).strict(),
  z.object({ ...shared, type: z.literal('MATCHING'),
    payload: z.object({ left: choices, right: choices, explanation }).strict(),
    correctAnswer: z.array(index.max(3)).length(4).refine(distinctIndices, 'Match each choice once.'),
  }).strict(),
  z.object({ ...shared, type: z.literal('CLOZE'),
    payload: z.object({ segments: z.array(z.string().max(1000)).min(2).max(9),
      bank: z.array(text(200)).min(2).max(16).refine(distinctText, 'Bank tokens must be distinct.'), explanation,
    }).strict(),
    correctAnswer: z.array(index).max(8).refine(distinctIndices, 'Use each bank token once.'),
  }).strict(),
  z.object({ ...shared, type: z.literal('TRUE_FALSE_NOT_GIVEN'),
    payload: z.object({ passage: text(4000), statement: text(500), explanation }).strict(),
    correctAnswer: z.enum(['TRUE', 'FALSE', 'NOT_GIVEN']),
  }).strict(),
]).transform(question => question.type === 'FILL_BLANK'
  ? { ...question, payload: { ...question.payload, metadata: { gradingPolicy: FILL_BLANK_POLICY } } }
  : question
).superRefine((question, ctx) => {
  if (question.type === 'FILL_BLANK' && !validFillBlankPolicy(question.payload, question.correctAnswer)) {
    ctx.addIssue({ code: 'custom', path: ['payload'], message: 'Provide one blank and a distinct accepted answer set that includes the key.' });
  }
  if (question.type === 'CLOZE') {
    const { segments, bank } = question.payload;
    const blanks = segments.length - 1;
    if (question.correctAnswer.length !== blanks || bank.length <= blanks ||
        question.correctAnswer.some(answer => answer >= bank.length)) {
      ctx.addIssue({ code: 'custom', path: ['correctAnswer'], message: 'Provide one in-range answer per blank and at least one distractor.' });
    }
  }
});

export type QuestionContent = z.output<typeof questionContentSchema>;
export const questionIdSchema = z.object({ id }).strict();
export const createQuestionSchema = z.object({ levelId: id, supersedesId: id.optional(), question: questionContentSchema }).strict();
export const versionSchema = z.object({ version: index.max(2147483646) }).strict();
export const editQuestionSchema = versionSchema.extend({ question: questionContentSchema });
export const rejectQuestionSchema = versionSchema.extend({ reason: text(1000) });
export const questionListSchema = z.object({
  levelId: id.optional(),
  status: z.nativeEnum(QuestionStatus).optional(),
  before: id.optional(),
  limit: z.string().regex(/^\d{1,2}$/).transform(Number).pipe(z.number().int().min(1).max(50)).default('20'),
}).strict();
