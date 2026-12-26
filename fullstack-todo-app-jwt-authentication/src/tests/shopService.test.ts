import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ShopService } from '../services/shopService';
import { shopItemCreateInput } from '../validators/shopValidators';

const shop = new ShopService(() => new Date('2026-11-30T07:00:00Z'));
const settings = { coinsPer1000Vnd: 1 };
const item = { id: 'gift', version: 3, active: true, tier: 'WEEK', emoji: '🎁', iconKey: null, priceVnd: 10000, priceCoins: 10 };
const input = { itemId: item.id, itemVersion: item.version, requestId: '9db4a763-3d83-4517-a378-1f3d28c48fef' };
const policies = (['WEEK', 'MONTH', 'QUARTER', 'YEAR'] as const).map(tier => ({ tier, minVnd: 10000, maxVnd: 99000, maxPerPeriod: 1 }));

function mockTransaction() {
  const tx = {
    $queryRaw: jest.fn(),
    shopSettings: { findUnique: jest.fn().mockResolvedValue(settings) },
    shopTierPolicy: { findMany: jest.fn().mockResolvedValue(policies) },
    shopItem: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(item),
      findUniqueOrThrow: jest.fn().mockResolvedValue(item),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
    shopRedemption: {
      findUnique: jest.fn().mockResolvedValue(null),
      findFirst: jest.fn().mockResolvedValue({ userId: 'student' }),
      findFirstOrThrow: jest.fn().mockResolvedValue({ status: 'REQUESTED', coinsSpent: 10 }),
      groupBy: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
    coinTransaction: { create: jest.fn() },
    user: { findUnique: jest.fn().mockResolvedValue(null), updateMany: jest.fn(), update: jest.fn() },
  };
  const implementation = ((fn: (value: typeof tx) => unknown) => fn(tx)) as unknown as typeof prisma.$transaction;
  const transaction = jest.spyOn(prisma, '$transaction').mockImplementation(implementation);
  return { tx, transaction };
}

afterEach(() => jest.restoreAllMocks());

it('rechecks account and role after taking the same row lock as Freeze', async () => {
  const { tx, transaction } = mockTransaction();
  tx.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{ role: 'TEACHER' }]);
  await expect(shop.request('missing', input)).rejects.toMatchObject({ status: 401 });
  await expect(shop.request('changed-role', input)).rejects.toMatchObject({ status: 403 });
  expect(tx.$queryRaw.mock.calls[0][0].join('')).toMatch(/FROM users.*FOR UPDATE/s);
  expect(tx.$queryRaw.mock.calls[0][1]).toBe('missing');
  expect(transaction.mock.calls[0][1]).toEqual({ isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
  expect(tx.shopRedemption.findUnique).not.toHaveBeenCalled();
});

it('rechecks a student role before cancel and never writes when the role changed', async () => {
  const { tx } = mockTransaction();
  tx.$queryRaw.mockResolvedValueOnce([{ role: 'ADMIN' }]);
  await expect(shop.cancel('student', 'request')).rejects.toMatchObject({ status: 403 });
  expect(tx.shopRedemption.findFirst).toHaveBeenCalledWith({
    where: { id: 'request', userId: 'student' },
    select: { userId: true },
  });
  expect(tx.shopRedemption.updateMany).not.toHaveBeenCalled();
});

it('reports a missing reader after loading the student catalog snapshot', async () => {
  const { tx, transaction } = mockTransaction();
  await expect(shop.studentCatalog('missing')).rejects.toMatchObject({ status: 401 });
  expect(tx.shopItem.findMany).toHaveBeenCalledTimes(1);
  expect(transaction.mock.calls[0][1]).toEqual({ isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
});

it('caps remaining slots at zero when an existing user has used more than the new policy', async () => {
  const { tx } = mockTransaction();
  tx.user.findUnique.mockResolvedValue({ coinBalance: 7 });
  tx.shopRedemption.groupBy.mockResolvedValue([{ tier: 'WEEK', _count: { _all: 3 } }]);
  expect(await shop.studentCatalog('student')).toMatchObject({ coins: 7, limits: [
    { tier: 'WEEK', remaining: 0 }, { tier: 'MONTH', remaining: 1 },
    { tier: 'QUARTER', remaining: 1 }, { tier: 'YEAR', remaining: 1 },
  ] });
});

it('fails with a conflict if the status compare-and-set loses and never creates a refund', async () => {
  const { tx } = mockTransaction();
  tx.$queryRaw.mockResolvedValue([{ role: 'STUDENT', coinBalance: 0 }]);
  await expect(shop.cancel('student', 'request')).rejects.toMatchObject({ status: 409 });
  expect(tx.shopRedemption.updateMany).toHaveBeenCalledWith({
    where: { id: 'request', userId: 'student', status: 'REQUESTED' },
    data: expect.objectContaining({ status: 'CANCELLED', refundRewardKey: 'SHOP_REFUND:request' }),
  });
  expect(tx.coinTransaction.create).not.toHaveBeenCalled();
  expect(tx.user.update).not.toHaveBeenCalled();
});

it('returns a conflict when the catalog version loses its compare-and-set', async () => {
  const { tx } = mockTransaction();
  tx.$queryRaw.mockResolvedValue([settings]);
  await expect(shop.editItem(item.id, { version: 3, priceVnd: 10001 })).rejects.toMatchObject({ status: 409 });
  expect(tx.shopItem.updateMany).toHaveBeenCalledWith({
    where: { id: item.id, version: 3 }, data: { priceVnd: 10001, priceCoins: 11, version: { increment: 1 } },
  });
  expect(tx.shopItem.findUniqueOrThrow).not.toHaveBeenCalled();
});

it('accepts an emoji or a known icon and rejects both together and unknown icons', async () => {
  const input = { tier: 'WEEK', title: 'Quà', description: 'Quà thử', priceVnd: 10000 };
  expect(shopItemCreateInput.parse({ ...input, emoji: '🎁' })).toMatchObject({ emoji: '🎁', active: false, iconKey: null });
  expect(shopItemCreateInput.parse({ ...input, iconKey: 'star' })).toMatchObject({ emoji: null, iconKey: 'star' });
  expect(shopItemCreateInput.safeParse({ ...input, emoji: 'abc' }).success).toBe(false);
  expect(shopItemCreateInput.safeParse({ ...input, iconKey: 'external' }).success).toBe(false);
  await expect(shop.createItem(shopItemCreateInput.parse({ ...input, emoji: '🎁', iconKey: 'star' })))
    .rejects.toMatchObject({ code: 'SHOP_ICON_REQUIRED' });
});

it('handles an unconfigured shop without substituting a hardcoded exchange rate', async () => {
  const { tx } = mockTransaction();
  tx.shopSettings.findUnique.mockResolvedValue(null);
  await expect(shop.adminCatalog()).rejects.toMatchObject({ status: 503, code: 'SHOP_NOT_CONFIGURED' });
});
