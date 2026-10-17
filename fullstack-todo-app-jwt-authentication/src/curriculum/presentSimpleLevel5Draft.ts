import { readFileSync } from 'fs';
import { resolve } from 'path';
import { z } from 'zod';

export const level5DraftFile = resolve(__dirname, '../../../docs/curriculum/present-simple-level5-draft.json');
const text = z.string().trim().min(1);
export const level5DraftSchema = z.object({
  curriculum: z.literal('PRESENT_SIMPLE'), levelOrder: z.literal(5),
  reviewStatus: z.literal('DRAFT_AWAITING_USER_APPROVAL'), published: z.literal(false),
  bankDistributionStatus: z.literal('PROPOSED_NOT_APPROVED'),
  attemptQuota: z.object({ EASY: z.literal(1), MEDIUM: z.literal(3), HARD: z.literal(6) }).strict(),
  questions: z.array(z.object({
    code: z.string().regex(/^PS-L5-[EMH]\d{2}$/), difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
    type: z.literal('TRUE_FALSE_NOT_GIVEN'), prompt: text,
    payload: z.object({ passage: text, statement: text, explanation: text,
      metadata: z.object({ schemaVersion: z.literal(1), title: text, topic: text, grammarSkill: text, evidence: text,
        reviewStatus: z.literal('DRAFT_AWAITING_USER_APPROVAL'), independentApproval: z.literal(false) }).strict(),
    }).strict(),
    correctAnswer: z.enum(['TRUE', 'FALSE', 'NOT_GIVEN']), published: z.literal(false), reviewedAt: z.null(),
  }).strict()).length(40),
}).strict().superRefine((bank, ctx) => {
  const passages = new Set<string>();
  bank.questions.forEach((q, i) => {
    const tier = i < 4 ? 'EASY' : i < 16 ? 'MEDIUM' : 'HARD';
    const n = i < 4 ? i + 1 : i < 16 ? i - 3 : i - 15;
    const error = (message: string) => ctx.addIssue({ code: 'custom', message: `${q.code}: ${message}` });
    if (q.difficulty !== tier || q.code !== `PS-L5-${tier[0]}${String(n).padStart(2, '0')}`) error('Unexpected draft code/difficulty');
    const normalized = q.payload.passage.toLowerCase().replace(/\s+/g, ' ').trim();
    if (passages.has(normalized)) error('Duplicate passage'); passages.add(normalized);
    if (!q.payload.passage.includes(q.payload.metadata.evidence)) error('Evidence must quote the passage');
    if (!/[À-ỹ]/u.test(q.payload.explanation)) error('Vietnamese explanation required');
  });
});
export type Level5Draft = z.infer<typeof level5DraftSchema>;
// Offline structural validation, not editorial approval or a publication command.
export const loadLevel5Draft = (): Level5Draft => level5DraftSchema.parse(JSON.parse(readFileSync(level5DraftFile, 'utf8')));
