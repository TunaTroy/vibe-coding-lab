import { isPublishedQuestion } from '../services/questionBankPolicy';

const legacy = { code: 'PS-L1-E01', published: true, reviewedAt: new Date(), status: null };

it('accepts reviewed legacy and authored questions with a stable code', () => {
  expect(isPublishedQuestion(legacy)).toBe(true);
  expect(isPublishedQuestion({ ...legacy, status: 'PUBLISHED' })).toBe(true);
});

it('rejects incomplete legacy and authored publication flags', () => {
  expect(isPublishedQuestion({ ...legacy, published: false })).toBe(false);
  expect(isPublishedQuestion({ ...legacy, reviewedAt: null })).toBe(false);
  expect(isPublishedQuestion({ ...legacy, code: '' })).toBe(false);
});

it('rejects archive and review states even when the old flag is set', () => {
  expect(isPublishedQuestion({ ...legacy, archivedAt: new Date() })).toBe(false);
  expect(isPublishedQuestion({ ...legacy, status: 'IN_REVIEW' })).toBe(false);
  expect(isPublishedQuestion({ ...legacy, status: 'ARCHIVED' })).toBe(false);
});
