import { Prisma, Question } from '@prisma/client';

export const LEVEL_TYPES: Record<number, Question['type']> = {
  1: 'MULTIPLE_CHOICE', 2: 'FILL_BLANK', 3: 'MATCHING', 4: 'CLOZE', 5: 'TRUE_FALSE_NOT_GIVEN',
};

export const publishedQuestionWhere: Prisma.QuestionWhereInput = {
  published: true, reviewedAt: { not: null }, code: { not: '' }, archivedAt: null,
  OR: [{ status: null }, { status: 'PUBLISHED' }],
};

type Publication = Pick<Question, 'published' | 'reviewedAt' | 'code'> &
  Partial<Pick<Question, 'status' | 'archivedAt'>>;

export function isPublishedQuestion(question: Publication): boolean {
  return question.published && question.reviewedAt != null && Boolean(question.code) &&
    question.archivedAt == null && (question.status == null || question.status === 'PUBLISHED');
}
