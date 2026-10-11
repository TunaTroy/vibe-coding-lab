import { Prisma, QuestionType } from '@prisma/client';

// Stored in each new question's payload and copied into attempt snapshots.
// Untagged historical snapshots keep their original exact grading behavior.
export const FILL_BLANK_POLICY = 'FILL_BLANK_EXACT_V1';

export function normalizeFillBlankAnswer(answer: string): string {
  return answer.normalize('NFC').replace(/[\u2018\u2019\u02bc\uff07]/g, "'")
    .trim().replace(/\s+/g, ' ').toLowerCase();
}

function payloadObject(payload: Prisma.JsonValue): Prisma.JsonObject {
  return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
}

export function hasFillBlankPolicy(payload: Prisma.JsonValue): boolean {
  const metadata = payloadObject(payload).metadata;
  return Boolean(metadata && typeof metadata === 'object' && !Array.isArray(metadata) &&
    metadata.gradingPolicy === FILL_BLANK_POLICY);
}

export function validFillBlankPolicy(payload: Prisma.JsonValue, correctAnswer: Prisma.JsonValue): boolean {
  const p = payloadObject(payload);
  if (!hasFillBlankPolicy(payload) || typeof p.sentence !== 'string' ||
    (p.sentence.match(/_+/g) ?? []).length !== 1 || !p.sentence.includes('___') ||
    p.sentence.replace('___', '').includes('_') ||
    typeof correctAnswer !== 'string' || !correctAnswer.trim() || correctAnswer.length > 200 ||
    !Array.isArray(p.acceptedAnswers) || p.acceptedAnswers.length < 1 || p.acceptedAnswers.length > 8 ||
    p.acceptedAnswers.some(answer => typeof answer !== 'string' || !answer.trim() || answer.length > 200)) return false;
  const answers = (p.acceptedAnswers as string[]).map(normalizeFillBlankAnswer);
  return answers.includes(normalizeFillBlankAnswer(correctAnswer)) && new Set(answers).size === answers.length;
}

export function fillBlankAcceptedAnswers(payload: Prisma.JsonValue): string[] {
  if (!hasFillBlankPolicy(payload)) return [];
  const values = payloadObject(payload).acceptedAnswers;
  return Array.isArray(values) ? values.filter((value): value is string => typeof value === 'string') : [];
}

type GradedQuestion = { type: QuestionType; payload: Prisma.JsonValue;
  correctAnswer: Prisma.JsonValue; submittedAnswer: Prisma.JsonValue | null };

export function isLevelAnswerCorrect(question: GradedQuestion): boolean {
  if (question.type === 'FILL_BLANK' && hasFillBlankPolicy(question.payload)) {
    return typeof question.submittedAnswer === 'string' &&
      validFillBlankPolicy(question.payload, question.correctAnswer) &&
      fillBlankAcceptedAnswers(question.payload).some(answer =>
        normalizeFillBlankAnswer(answer) === normalizeFillBlankAnswer(question.submittedAnswer as string));
  }
  return JSON.stringify(question.submittedAnswer) === JSON.stringify(question.correctAnswer);
}
