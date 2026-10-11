import { CoinRewardService, conquestAmount, conquestRewardKey } from '../services/coinRewardService';
import { Prisma } from '@prisma/client';

describe('CoinRewardService', () => {
  const claims = new Set<string>();
  const entries: Array<{ amount: number; rewardKey: string }> = [];
  let balance: number;
  const tx = {
    $queryRaw: jest.fn().mockResolvedValue([]),
    coinConquestClaim: { createMany: jest.fn(async ({ data }: any) => {
      const key = data[0].rewardKey;
      if (claims.has(key)) return { count: 0 };
      claims.add(key);
      return { count: 1 };
    }) },
    coinTransaction: { create: jest.fn(async ({ data }: any) => { entries.push(data); }) },
    user: { update: jest.fn(async ({ data }: any) => { balance += data.coinBalance.increment; }) },
  };
  const service = new CoinRewardService(tx as unknown as Prisma.TransactionClient);
  const base = { userId: 'user', target: 'LEVEL' as const, targetId: 'level1', attemptId: 'attempt1', tenseCode: 'PRESENT_SIMPLE', levelOrder: 1, previouslyPerfect: false };

  beforeEach(() => { claims.clear(); entries.length = 0; balance = 37; jest.clearAllMocks(); });

  it('uses central rewards for all five levels and Boss', () => {
    expect([1, 2, 3, 4, 5].map(order => conquestAmount('PRESENT_SIMPLE', 'LEVEL', order))).toEqual([10, 15, 20, 30, 40]);
    expect(conquestAmount('PRESENT_SIMPLE', 'BOSS')).toBe(60);
  });

  it.each([7, 8, 9])('%i/10 pays no Coin despite passing', async () => {
    expect(await service.claimConquest({ ...base, perfect: false })).toEqual({ amount: 0, reason: 'NOT_PERFECT' });
    expect(balance).toBe(37);
    expect(entries).toHaveLength(0);
  });

  it('pays once after an earlier nonperfect pass, including concurrent claims', async () => {
    await service.claimConquest({ ...base, perfect: false });
    const results = await Promise.all([
      service.claimConquest({ ...base, perfect: true }),
      service.claimConquest({ ...base, attemptId: 'attempt2', perfect: true }),
    ]);
    expect(results.map(result => result.amount).sort()).toEqual([0, 10]);
    expect(balance).toBe(47);
    expect(entries).toHaveLength(1);
    expect(entries[0].rewardKey).toBe(conquestRewardKey('user', 'LEVEL', 'level1'));
  });

  it('does not pay a historical perfect or a repeat', async () => {
    expect(await service.claimConquest({ ...base, perfect: true, previouslyPerfect: true })).toEqual({ amount: 0, reason: 'LEGACY_PERFECT' });
    expect(await service.claimConquest({ ...base, perfect: true })).toEqual({ amount: 0, reason: 'ALREADY_CLAIMED' });
    expect(balance).toBe(37);
    expect(entries).toHaveLength(0);
  });

  it('scopes claims by user, tense level and Boss', async () => {
    const inputs = [
      { ...base, perfect: true },
      { ...base, userId: 'other', perfect: true },
      { ...base, targetId: 'another-tense-level1', perfect: true },
      { ...base, target: 'BOSS' as const, targetId: 'boss1', levelOrder: undefined, perfect: true },
    ];
    const results = await Promise.all(inputs.map(input => service.claimConquest(input)));
    expect(results.map(result => result.amount)).toEqual([10, 10, 10, 60]);
    expect(new Set(entries.map(entry => entry.rewardKey)).size).toBe(4);
  });

  it('never pays teaching fallback', async () => {
    expect(await service.claimConquest({ ...base, perfect: true, teachingFallback: true })).toEqual({ amount: 0, reason: 'TEACHING_FALLBACK' });
    expect(entries).toHaveLength(0);
  });
});
