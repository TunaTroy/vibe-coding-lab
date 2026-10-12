import { readFileSync } from 'fs';
import { resolve } from 'path';
import { z } from 'zod';

export const level3DraftFile = resolve(__dirname, '../../../docs/curriculum/present-simple-level3-draft.json');
const nonempty = z.string().trim().min(1);
const skill = z.string().regex(/^[A-Z][A-Z_]+$/);
const questionSchema = z.object({
  code: z.string().regex(/^PS-L3-[EMH]\d{2}$/),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  type: z.literal('MATCHING'),
  prompt: nonempty,
  payload: z.object({
    left: z.array(nonempty).length(4),
    right: z.array(nonempty).length(4),
    explanation: nonempty,
    metadata: z.object({
      schemaVersion: z.literal(1), grammarSkill: skill, skills: z.array(skill).min(1),
      reviewStatus: z.literal('DRAFT_AWAITING_EDITORIAL_APPROVAL'),
      englishPass: z.literal('INTERNAL_COMPLETE'), matchingPass: z.literal('INTERNAL_COMPLETE'),
      independentApproval: z.literal(false), pairRationales: z.array(nonempty).length(4),
    }).strict(),
  }).strict(),
  correctAnswer: z.array(z.number().int().min(0).max(3)).length(4),
  published: z.literal(false), reviewedAt: z.null(),
}).strict();

export const level3DraftSchema = z.object({
  curriculum: z.literal('PRESENT_SIMPLE'), levelOrder: z.literal(3),
  reviewStatus: z.literal('DRAFT_AWAITING_EDITORIAL_APPROVAL'), published: z.literal(false),
  attemptQuota: z.object({ EASY: z.literal(3), MEDIUM: z.literal(5), HARD: z.literal(2) }).strict(),
  questions: z.array(questionSchema).length(40),
}).strict().superRefine((bank, ctx) => {
  const seenLeft = new Set<string>();
  const normalize = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  bank.questions.forEach((q, i) => {
    const tier = i < 12 ? 'EASY' : i < 32 ? 'MEDIUM' : 'HARD';
    const number = i < 12 ? i + 1 : i < 32 ? i - 11 : i - 31;
    const error = (message: string) => ctx.addIssue({ code: 'custom', message: `${q.code}: ${message}` });
    if (q.code !== `PS-L3-${tier[0]}${String(number).padStart(2, '0')}` || q.difficulty !== tier) error('Unexpected code or difficulty');
    if (new Set(q.correctAnswer).size !== 4) error('Mappings must be one-to-one');
    if (new Set(q.payload.right.map(normalize)).size !== 4) error('Duplicate right option');
    if (!/[À-ỹ]/u.test(q.payload.explanation) || q.payload.metadata.pairRationales.some(r => !/[À-ỹ]/u.test(r))) error('Missing Vietnamese explanation');
    q.payload.left.forEach((left, row) => {
      const normalized = normalize(left);
      if (seenLeft.has(normalized)) error('Duplicate left context');
      seenLeft.add(normalized);
      const blanks = (left.match(/___/g) ?? []).length;
      const pieces = q.payload.right[q.correctAnswer[row]]?.split(' / ') ?? [];
      if (!blanks || blanks !== pieces.length) error('Answer does not fill every blank');
      // Explanations refer to content, not shuffled display positions.
      if (!q.payload.explanation.includes(`${left} → ${q.payload.right[q.correctAnswer[row]]}`)) error('Explanation disagrees with mapping');
    });
  });
});

export type Level3Draft = z.infer<typeof level3DraftSchema>;

// Offline reader only: no Prisma client, publication function, or database writes.
export function loadLevel3Draft(): Level3Draft {
  return level3DraftSchema.parse(JSON.parse(readFileSync(level3DraftFile, 'utf8')));
}
