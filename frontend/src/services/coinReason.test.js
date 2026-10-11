import assert from 'node:assert/strict';
import test from 'node:test';
import { coinReasonText } from './coinReason.js';

test('coin outcome explains perfect, repeat and nonperfect attempts', () => {
  assert.match(coinReasonText('FIRST_PERFECT', 10), /10 Coin/);
  assert.match(coinReasonText('ALREADY_CLAIMED', 0), /không nhận thêm/);
  assert.match(coinReasonText('LEGACY_PERFECT', 0), /trước khi/);
  assert.match(coinReasonText('NOT_PERFECT', 0), /10\/10/);
});
