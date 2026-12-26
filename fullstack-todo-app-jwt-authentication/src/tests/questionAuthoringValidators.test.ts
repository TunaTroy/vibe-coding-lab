import { questionContentSchema, questionListSchema, versionSchema } from '../validators/questionAuthoringValidators';

const common = { prompt: 'Choose an answer.', difficulty: 'EASY' };
const explanation = 'Test explanation.';
const multipleChoice = { ...common, type: 'MULTIPLE_CHOICE', payload: { options: ['A', 'B', 'C', 'D'], explanation }, correctAnswer: 0 };
const fill = { ...common, type: 'FILL_BLANK', payload: { sentence: 'We ___ every day.', acceptedAnswers: ['walk'], explanation }, correctAnswer: 'walk' };
const matching = { ...common, type: 'MATCHING', payload: { left: ['1', '2', '3', '4'], right: ['A', 'B', 'C', 'D'], explanation }, correctAnswer: [0, 1, 2, 3] };
const cloze = { ...common, type: 'CLOZE', payload: { segments: ['', ' every day.'], bank: ['Walk', 'Walking'], explanation }, correctAnswer: [0] };
const trueFalse = { ...common, type: 'TRUE_FALSE_NOT_GIVEN', payload: { passage: 'Mai walks.', statement: 'Mai walks.', explanation }, correctAnswer: 'TRUE' };

it.each([multipleChoice, fill, matching, cloze, trueFalse])('accepts $type', question => {
  const parsed = questionContentSchema.parse(question);
  expect(parsed.type).toBe(question.type);
  if (parsed.type === 'FILL_BLANK') expect(parsed.payload.metadata.gradingPolicy).toBe('FILL_BLANK_EXACT_V1');
});

it.each([
  { ...multipleChoice, payload: { ...multipleChoice.payload, options: ['A', 'a ', 'C', 'D'] } },
  { ...multipleChoice, correctAnswer: 4 },
  { ...multipleChoice, prompt: 'a'.repeat(501) },
  { ...fill, correctAnswer: 'walks' },
  { ...fill, payload: { ...fill.payload, sentence: 'We ___ and ___.' } },
  { ...matching, correctAnswer: [0, 0, 2, 3] },
  { ...matching, correctAnswer: [0, 1, 2, 4] },
  { ...cloze, correctAnswer: [] },
  { ...cloze, payload: { ...cloze.payload, segments: ['I ', ' and ', '.'] }, correctAnswer: [0, 1] },
  { ...cloze, correctAnswer: [2] },
  { ...cloze, correctAnswer: [0, 0] },
  { ...trueFalse, correctAnswer: 'UNKNOWN' },
  { ...trueFalse, payload: { ...trueFalse.payload, passage: ' ' } },
  { ...trueFalse, payload: { ...trueFalse.payload, status: 'PUBLISHED' } },
])('rejects invalid $type', question => {
  expect(questionContentSchema.safeParse(question).success).toBe(false);
});

it('bounds pagination and accepts the maximum valid version input', () => {
  expect(questionListSchema.parse({})).toEqual({ limit: 20 });
  expect(questionListSchema.parse({ limit: '50' }).limit).toBe(50);
  expect(questionListSchema.safeParse({ limit: '51' }).success).toBe(false);
  expect(versionSchema.safeParse({ version: 2147483646 }).success).toBe(true);
  expect(versionSchema.safeParse({ version: 2147483647 }).success).toBe(false);
});
