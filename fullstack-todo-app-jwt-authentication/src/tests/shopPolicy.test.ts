import { Prisma, PrismaClient, ShopTier } from '@prisma/client';
import { maxShopInteger, quoteShopItem, readShopPolicy, setShopPolicy, shopPriceCoins, ShopPolicyInput } from '../services/shopPolicy';
import { shopPolicyInput } from '../validators/shopValidators';

const approvedShopPolicy: ShopPolicyInput = {
  coinsPer1000Vnd: 1,
  tiers: [
    { tier: 'WEEK', minVnd: 10000, maxVnd: 99000, maxPerPeriod: 1 },
    { tier: 'MONTH', minVnd: 100000, maxVnd: 999000, maxPerPeriod: 1 },
    { tier: 'QUARTER', minVnd: 1000000, maxVnd: 2999000, maxPerPeriod: 1 },
    { tier: 'YEAR', minVnd: 3000000, maxVnd: 9999000, maxPerPeriod: 1 },
  ],
};

function policyClient(items: object[] = []) {
  const settings = { coinsPer1000Vnd: 1 };
  const tx = {
    shopSettings: { findUnique: jest.fn().mockResolvedValue(settings), upsert: jest.fn().mockResolvedValue(settings) },
    shopTierPolicy: { findMany: jest.fn().mockResolvedValue(approvedShopPolicy.tiers), upsert: jest.fn() },
    shopItem: { findMany: jest.fn().mockResolvedValue(items), update: jest.fn() },
    $queryRaw: jest.fn().mockResolvedValue([settings]),
  };
  const client = { $transaction: jest.fn(operation => operation(tx)) } as unknown as PrismaClient;
  return { tx, db: client, read: tx as unknown as Prisma.TransactionClient };
}

describe('Shop pricing', () => {
  test.each([[10000, 1, 10], [10001, 2, 21], [1, 1, 1], [maxShopInteger, 1000, maxShopInteger]])(
    'prices %i at rate %i as %i', (price, rate, coins) => {
      expect(shopPriceCoins(price, rate)).toBe(coins);
    },
  );

  test.each([[0, 1], [1.5, 1], [maxShopInteger + 1, 1], [500, 0], [500, 1.5], [500, maxShopInteger + 1]])(
    'rejects invalid integer inputs (%s, %s)', (price, rate) => {
      expect(() => shopPriceCoins(price, rate)).toThrow(expect.objectContaining({ code: 'SHOP_PRICE_INVALID' }));
    },
  );

  it('rejects computed amounts outside the ledger range', () => {
    expect(() => shopPriceCoins(maxShopInteger, maxShopInteger))
      .toThrow(expect.objectContaining({ code: 'SHOP_PRICE_LIMIT' }));
  });

  it('quotes the configured bounds and rejects the gap before the next tier', async () => {
    const { read } = policyClient();
    const policy = await readShopPolicy(read);
    expect(quoteShopItem(policy, ShopTier.WEEK, 10000)).toBe(10);
    expect(quoteShopItem(policy, ShopTier.WEEK, 99000)).toBe(99);
    for (const price of [9999, 99001]) {
      expect(() => quoteShopItem(policy, ShopTier.WEEK, price))
        .toThrow(expect.objectContaining({ code: 'SHOP_OUTSIDE_TIER' }));
    }
  });
});

describe('Shop policy persistence', () => {
  it('uses the shared row lock for writes to the catalog, and plain reads for a snapshot', async () => {
    const { tx, read } = policyClient();
    expect(await readShopPolicy(read, true)).toMatchObject({ coinsPer1000Vnd: 1 });
    expect(tx.$queryRaw.mock.calls[0][0].join('')).toMatch(/FOR SHARE/);
    expect(tx.shopSettings.findUnique).not.toHaveBeenCalled();
    expect(await readShopPolicy(read)).toMatchObject({ tiers: { WEEK: { maxPerPeriod: 1 } } });
  });

  it('fails closed with a missing setting or an incomplete tier list', async () => {
    const { tx, read } = policyClient();
    tx.$queryRaw.mockResolvedValueOnce([]);
    await expect(readShopPolicy(read, true)).rejects.toMatchObject({ status: 503 });
    tx.shopTierPolicy.findMany.mockResolvedValueOnce([]);
    await expect(readShopPolicy(read)).rejects.toMatchObject({ status: 503 });
  });

  it('reprices only changed active items after taking the settings lock', async () => {
    const { tx, db } = policyClient([
      { id: 'same', tier: 'WEEK', priceVnd: 10000, priceCoins: 10 },
      { id: 'changed', tier: 'WEEK', priceVnd: 10001, priceCoins: 5 },
    ]);
    expect(await setShopPolicy(db, approvedShopPolicy)).toMatchObject({ repriced: 1 });
    expect(tx.shopSettings.upsert.mock.invocationCallOrder[0]).toBeLessThan(tx.shopItem.findMany.mock.invocationCallOrder[0]);
    expect(tx.shopItem.update).toHaveBeenCalledTimes(1);
    expect(tx.shopItem.update).toHaveBeenCalledWith({
      where: { id: 'changed' }, data: { priceCoins: 11, version: { increment: 1 } },
    });
  });

  it('reports an active item excluded by new bounds before any repricing commits', async () => {
    const { db } = policyClient([{ id: 'excluded', title: 'Out of policy', tier: 'WEEK', priceVnd: 100000, priceCoins: 100 }]);
    await expect(setShopPolicy(db, approvedShopPolicy)).rejects.toMatchObject({
      status: 409, message: expect.stringContaining('excluded'),
    });
  });

  test.each([
    ['missing', approvedShopPolicy.tiers.slice(0, 3), 'SHOP_TIERS_REQUIRED'],
    ['duplicate', [approvedShopPolicy.tiers[0], ...approvedShopPolicy.tiers.slice(0, 3)], 'SHOP_TIERS_REQUIRED'],
    ...[
      { minVnd: 1.5 }, { minVnd: 0 }, { maxVnd: 9999 },
      { maxPerPeriod: 1.1 }, { maxPerPeriod: 0 }, { maxPerPeriod: maxShopInteger + 1 },
    ].map((patch, index) => ['invalid ' + index,
      [{ ...approvedShopPolicy.tiers[0], ...patch }, ...approvedShopPolicy.tiers.slice(1)], 'SHOP_TIER_INVALID'] as const),
  ] as const)('validates %s tiers before writing', async (_label, tiers, code) => {
    const { db } = policyClient();
    await expect(setShopPolicy(db, { coinsPer1000Vnd: 1, tiers: [...tiers] })).rejects.toMatchObject({ code });
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('defaults the per-tier limit and rejects malformed and surplus settings', () => {
    const data = {
      coinsPer1000Vnd: 2,
      tiers: approvedShopPolicy.tiers.map(({ maxPerPeriod, ...tier }) => tier),
    };
    expect(shopPolicyInput.parse(data).tiers.every(tier => tier.maxPerPeriod === 1)).toBe(true);
    expect(shopPolicyInput.safeParse({ ...data, price: 1 }).success).toBe(false);
    expect(shopPolicyInput.safeParse({ ...data, tiers: [] }).success).toBe(false);
  });
});
