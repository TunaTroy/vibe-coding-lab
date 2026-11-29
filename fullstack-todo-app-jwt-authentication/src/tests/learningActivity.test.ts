import { ActivityTotals, attemptSeconds, dateKey, learnerLevel, learningDate, moveDate, summarizeActivity } from '../services/learningActivity';

const utc = (value: string) => new Date(value);
const today = learningDate(utc('2026-11-25T01:00:00Z'));
const active = { attempts: 1, xp: 70, seconds: 120, checkedIn: false, freezeUsed: false };
const empty = { attempts: 0, xp: 0, seconds: 0, checkedIn: false, freezeUsed: false };
const row = (days: number, activity: ActivityTotals = active) => ({ ...activity, date: moveDate(today, days) });

describe('learning outcome calculations', () => {
  it('rolls into the next Vietnam calendar day at 17:00 UTC and handles leap days', () => {
    expect(dateKey(learningDate(utc('2024-02-28T16:59:59Z')))).toBe('2024-02-28');
    expect(dateKey(learningDate(utc('2024-02-28T17:00:00Z')))).toBe('2024-02-29');
    expect(dateKey(learningDate(utc('2026-12-31T17:00:00Z')))).toBe('2027-01-01');
  });

  it('keeps a 90-day calendar, counts active days and respects the difference between a freeze and an attempt', () => {
    const result = summarizeActivity([
      row(-90),
      row(-89),
      row(-10, empty),
      row(-4),
      row(-3, { ...empty, freezeUsed: true }),
      row(-2, { ...empty, checkedIn: true }),
      row(-1),
    ], today);
    expect(result.calendar).toHaveLength(90);
    expect(result.calendar[0].date).toBe('2026-08-28');
    expect(result.calendar[89]).toMatchObject({ date: '2026-11-25', ...empty });
    expect(result.calendar[86]).toMatchObject({ freezeUsed: true, attempts: 0 });
    expect(result.streak).toMatchObject({ current: 3, longest: 3, lastActiveDate: '2026-11-24' });
    expect(result.xp).toBe(280);
    expect(result.summary).toEqual({ seconds: 360, activeDays: 4, longest: 3 });
  });

  it('reports a stale and an empty streak without losing historical progress', () => {
    expect(summarizeActivity([row(-30), row(-29)], today).streak).toEqual({
      current: 0, longest: 2, lastActiveDate: '2026-10-27',
    });
    expect(summarizeActivity([], today).streak).toEqual({ current: 0, longest: 0, lastActiveDate: null });
  });

  it('uses exact server XP thresholds and bounds elapsed time per submitted attempt', () => {
    expect(learnerLevel(0)).toEqual({ number: 1, xp: 0, current: 0, goal: 200, next: 200 });
    expect(learnerLevel(499)).toMatchObject({ number: 2, current: 299, next: 1 });
    expect(learnerLevel(500)).toMatchObject({ number: 3, current: 0, next: 400 });
    const start = utc('2026-11-25T01:00:00Z');
    expect(attemptSeconds(start, utc('2026-11-25T01:00:18.900Z'))).toBe(18);
    expect(attemptSeconds(start, utc('2026-11-25T09:00:00Z'))).toBe(1800);
    expect(attemptSeconds(start, utc('2026-11-25T00:59:59Z'))).toBe(0);
  });
});
