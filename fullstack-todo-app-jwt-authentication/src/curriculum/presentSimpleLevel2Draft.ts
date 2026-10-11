import { readFileSync } from 'fs';
import { resolve } from 'path';
import { z } from 'zod';
import { FILL_BLANK_POLICY, normalizeFillBlankAnswer, validFillBlankPolicy } from '../services/fillBlankGrading';

export const level2DraftFile = resolve(__dirname, '../../../docs/curriculum/present-simple-level2-draft.json');

const questionSchema = z.object({
  code: z.string().regex(/^PS-L2-[EMH]\d{2}$/),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  type: z.literal('FILL_BLANK'),
  prompt: z.string().trim().min(1),
  payload: z.object({
    sentence: z.string().trim().min(1),
    acceptedAnswers: z.array(z.string().trim().min(1).max(200)).min(1).max(8),
    explanation: z.string().trim().min(1),
    metadata: z.object({
      schemaVersion: z.literal(1),
      grammarSkill: z.string().regex(/^[A-Z][A-Z_]+$/),
      grammarCue: z.string().trim().min(1),
      gradingPolicy: z.literal(FILL_BLANK_POLICY),
    }).strict(),
  }).strict(),
  correctAnswer: z.string().trim().min(1).max(200),
}).strict();

export const level2DraftSchema = z.object({
  curriculum: z.literal('PRESENT_SIMPLE'),
  levelOrder: z.literal(2),
  reviewStatus: z.literal('DRAFT_AWAITING_EDITORIAL_APPROVAL'),
  published: z.literal(false),
  attemptQuota: z.object({ EASY: z.literal(5), MEDIUM: z.literal(4), HARD: z.literal(1) }).strict(),
  questions: z.array(questionSchema).length(40),
}).strict().superRefine((bank, ctx) => {
  const codes = new Set<string>();
  const sentences = new Set<string>();
  bank.questions.forEach((q, i) => {
    const tier = i < 20 ? 'EASY' : i < 36 ? 'MEDIUM' : 'HARD';
    const number = i < 20 ? i + 1 : i < 36 ? i - 19 : i - 35;
    const expectedCode = `PS-L2-${tier[0]}${String(number).padStart(2, '0')}`;
    const sentence = normalizeFillBlankAnswer(q.payload.sentence);
    if (q.code !== expectedCode || q.difficulty !== tier) {
      ctx.addIssue({ code: 'custom', message: `Unexpected stable code or difficulty at position ${i + 1}` });
    }
    if (codes.has(q.code) || sentences.has(sentence)) ctx.addIssue({ code: 'custom', message: `Duplicate question: ${q.code}` });
    codes.add(q.code);
    sentences.add(sentence);
    if (q.prompt.includes('___') || !validFillBlankPolicy(q.payload, q.correctAnswer) ||
      q.payload.acceptedAnswers[0] !== q.correctAnswer) {
      ctx.addIssue({ code: 'custom', message: `Invalid blank or accepted answer set: ${q.code}` });
    }
  });
});

export type Level2Draft = z.infer<typeof level2DraftSchema>;

// Offline validation only. This module has no publication or database write function.
export function loadLevel2Draft(): Level2Draft {
  return level2DraftSchema.parse(JSON.parse(readFileSync(level2DraftFile, 'utf8')));
}
