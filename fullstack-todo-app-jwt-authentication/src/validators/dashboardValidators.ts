import { z } from 'zod';

export const emptyDashboardInput = z.object({}).strict();
export const freezePurchaseInput = z.object({ requestId: z.string().uuid() }).strict();
export const milestoneClaimParams = z.object({ id: z.string().regex(/^(streak|level)-\d{1,3}$/) }).strict();
export const leaderboardFilters = z.union([
  z.object({ metric: z.literal('coin').optional() }).strict(),
  z.object({ period: z.enum(['week', 'month']), metric: z.enum(['xp', 'time']) }).strict(),
]);
