import { shopPeriodKeys } from '../services/shopPeriods';

describe('shopPeriodKeys', () => {
  it('returns all four Vietnam calendar keys during an ordinary week', () => {
    expect(shopPeriodKeys(new Date('2026-06-10T02:00:00Z'))).toEqual({
      WEEK: '2026-W24', MONTH: '2026-06', QUARTER: '2026-Q2', YEAR: '2026',
    });
  });

  test.each([
    ['2026-11-29T16:59:00Z', '2026-11-29T17:00:00Z', 'WEEK', '2026-W48', '2026-W49'],
    ['2026-01-31T16:59:00Z', '2026-01-31T17:00:00Z', 'MONTH', '2026-01', '2026-02'],
    ['2026-03-31T16:59:00Z', '2026-03-31T17:00:00Z', 'QUARTER', '2026-Q1', '2026-Q2'],
    ['2025-12-31T16:59:00Z', '2025-12-31T17:00:00Z', 'YEAR', '2025', '2026'],
    ['2025-12-28T16:59:00Z', '2025-12-28T17:00:00Z', 'WEEK', '2025-W52', '2026-W01'],
    ['2027-01-03T16:59:00Z', '2027-01-03T17:00:00Z', 'WEEK', '2026-W53', '2027-W01'],
  ] as const)('changes %s at Vietnam midnight (%s)', (before, after, tier, previous, next) => {
    expect(shopPeriodKeys(new Date(before))[tier]).toBe(previous);
    expect(shopPeriodKeys(new Date(after))[tier]).toBe(next);
  });

  it('rejects an invalid instant', () => {
    expect(() => shopPeriodKeys(new Date(NaN))).toThrow(RangeError);
  });
});
