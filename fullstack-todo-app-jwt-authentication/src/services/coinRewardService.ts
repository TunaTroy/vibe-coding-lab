import { Prisma } from '@prisma/client';

export type ConquestTarget = 'LEVEL' | 'BOSS';
export type CoinReason = 'NOT_PERFECT' | 'FIRST_PERFECT' | 'ALREADY_CLAIMED' | 'LEGACY_PERFECT' | 'TEACHING_FALLBACK';

export const DEFAULT_CONQUEST_REWARDS = {
  levels: { 1: 10, 2: 15, 3: 20, 4: 30, 5: 40 },
  boss: 60,
} as const;

// Future chapters can override the shared values here without changing reward logic.
export const CHAPTER_REWARD_OVERRIDES: Record<string, { levels?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>; boss?: number }> = {};

export function conquestAmount(tenseCode: string, target: ConquestTarget, levelOrder?: number): number {
  const override = CHAPTER_REWARD_OVERRIDES[tenseCode];
  if (target === 'BOSS') return override?.boss ?? DEFAULT_CONQUEST_REWARDS.boss;
  if (!levelOrder || levelOrder < 1 || levelOrder > 5 || !Number.isInteger(levelOrder)) throw new Error('Invalid conquest level.');
  const order = levelOrder as 1 | 2 | 3 | 4 | 5;
  return override?.levels?.[order] ?? DEFAULT_CONQUEST_REWARDS.levels[order];
}

export function conquestRewardKey(userId: string, target: ConquestTarget, targetId: string): string {
  return `CONQUEST:${target}:${userId}:${targetId}`;
}

export class CoinRewardService {
  constructor(private readonly tx: Prisma.TransactionClient) {}

  async claimConquest(input: {
    userId: string; target: ConquestTarget; targetId: string; attemptId: string;
    tenseCode: string; levelOrder?: number; perfect: boolean; previouslyPerfect: boolean;
    teachingFallback?: boolean;
  }): Promise<{ amount: number; reason: CoinReason }> {
    if (input.teachingFallback) return { amount: 0, reason: 'TEACHING_FALLBACK' };
    if (!input.perfect) return { amount: 0, reason: 'NOT_PERFECT' };
    // All callers use the same transaction for grading, progress, ledger and balance.
    await this.tx.$queryRaw`SELECT id FROM users WHERE id = ${input.userId} FOR UPDATE`;
    const rewardKey = conquestRewardKey(input.userId, input.target, input.targetId);
    const inserted = await this.tx.coinConquestClaim.createMany({
      data: [{ rewardKey, userId: input.userId, targetType: input.target,
        targetId: input.targetId, attemptId: input.previouslyPerfect ? null : input.attemptId,
        legacy: input.previouslyPerfect }],
      skipDuplicates: true,
    });
    if (inserted.count === 0) return { amount: 0, reason: 'ALREADY_CLAIMED' };
    if (input.previouslyPerfect) return { amount: 0, reason: 'LEGACY_PERFECT' };
    const amount = conquestAmount(input.tenseCode, input.target, input.levelOrder);
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Invalid conquest reward.');
    await this.tx.coinTransaction.create({ data: {
      userId: input.userId, amount, rewardKey,
      source: input.target === 'LEVEL' ? 'CONQUEST_LEVEL' : 'CONQUEST_BOSS',
      referenceId: input.attemptId,
      reason: input.target === 'LEVEL' ? `Perfect Level ${input.levelOrder}` : 'Perfect Boss',
      metadata: { tenseCode: input.tenseCode, targetId: input.targetId },
    } });
    await this.tx.user.update({ where: { id: input.userId }, data: { coinBalance: { increment: amount } } });
    return { amount, reason: 'FIRST_PERFECT' };
  }
}
