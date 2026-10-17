import test from 'node:test';
import assert from 'node:assert/strict';
import { TRUE_FALSE_DRAFT_PREFIX, syncMatchingDraftUser, clearMatchingDrafts, readQuestionDraft, writeQuestionDraft, reconcileMatchingDrafts } from './matchingDrafts.js';
const memory = () => { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
const q = { id: 'q5', prompt: 'Read.', type: 'TRUE_FALSE_NOT_GIVEN', answer: null, payload: { passage: 'She walks.', statement: 'She runs.' } };
const a = { id: 'a5', status: 'ACTIVE', level: { id: 'l5', order: 5 }, questions: [q] };
const setup = () => { const s = memory(); syncMatchingDraftUser('u', s); return s; };
test('TFNG scalar draft preserves enum and binds user/attempt/question/level/content', () => {
  for (const value of ['TRUE', 'FALSE', 'NOT_GIVEN', null]) {
    const s = setup(); assert(writeQuestionDraft('u', a, q, value, s)); assert.equal(readQuestionDraft('u', a, q, s), value);
    assert(s.key(1).startsWith(TRUE_FALSE_DRAFT_PREFIX));
    for (const other of [{ ...q, id: 'other' }, { ...q, prompt: 'Changed' }, { ...q, payload: { ...q.payload, statement: 'Changed' } }, { ...q, payload: { ...q.payload, passage: 'Changed' } }]) assert.equal(readQuestionDraft('u', a, other, s), null);
    assert.equal(readQuestionDraft('other', a, q, s), null);
    assert.equal(readQuestionDraft('u', { ...a, id: 'other' }, q, s), null);
    assert.equal(readQuestionDraft('u', { ...a, level: { ...a.level, id: 'other' } }, q, s), null);
  }
});
test('TFNG server answer, completion, replacement and account cleanup take precedence', () => {
  for (const next of [{ ...a, status: 'COMPLETED' }, { ...a, id: 'replacement' }, { ...a, questions: [{ ...q, answer: 'TRUE' }] }]) {
    const s = setup(); writeQuestionDraft('u', a, q, 'FALSE', s); reconcileMatchingDrafts('u', next, s); assert.equal(s.length, 1);
  }
  const s = setup(); writeQuestionDraft('u', a, q, 'FALSE', s); syncMatchingDraftUser('other', s); assert.equal(s.length, 1);
  assert.equal(writeQuestionDraft('u', a, q, 'TRUE', s), false); clearMatchingDrafts(s); assert.equal(s.length, 0);
});
test('TFNG rejects malformed/expired/private drafts and tolerates denied storage', () => {
  const s = setup();
  for (const invalid of ['true', '', ['TRUE'], 0, {}, false]) assert.equal(writeQuestionDraft('u', a, q, invalid, s), false);
  writeQuestionDraft('u', a, { ...q, correctAnswer: 'SECRET', payload: { ...q.payload, explanation: 'SECRET', metadata: 'SECRET' } }, 'TRUE', s, 100);
  assert(!s.getItem(s.key(1)).includes('SECRET'));
  assert.equal(readQuestionDraft('u', a, q, s, 86400101), null);
  const denied = { getItem() { throw Error('denied'); } }; assert.equal(writeQuestionDraft('u', a, q, 'TRUE', denied), false); assert.equal(readQuestionDraft('u', a, q, denied), null);
});
