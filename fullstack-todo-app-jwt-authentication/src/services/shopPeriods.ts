import { ShopTier } from '@prisma/client';
import { learningDate, moveDate } from './learningActivity';

export const shopTiers = [ShopTier.WEEK, ShopTier.MONTH, ShopTier.QUARTER, ShopTier.YEAR] as const;

export function shopPeriodKeys(now: Date): Record<ShopTier, string> {
  if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid Shop date.');
  const day = learningDate(now);
  const year = day.getUTCFullYear();
  const month = day.getUTCMonth() + 1;
  const thursday = moveDate(day, 3 - ((day.getUTCDay() + 6) % 7));
  const weekYear = thursday.getUTCFullYear();
  const firstDayOfWeekYear = Date.UTC(weekYear, 0, 1);
  const week = Math.floor((thursday.getTime() - firstDayOfWeekYear) / (7 * 86_400_000)) + 1;
  return {
    WEEK: `${weekYear}-W${String(week).padStart(2, '0')}`,
    MONTH: `${year}-${String(month).padStart(2, '0')}`,
    QUARTER: `${year}-Q${Math.ceil(month / 3)}`,
    YEAR: String(year),
  };
}
