import { ShopItem, ShopRedemption } from '@prisma/client';
import { adminShopRedemption, studentShopItem, studentShopRedemption } from '../services/shopViews';

const now = new Date('2026-11-30T00:00:00Z');
const item: ShopItem = {
  id: 'gift', tier: 'WEEK', title: 'Sách', description: 'Một quyển sách',
  emoji: null, iconKey: 'book', priceVnd: 10001, priceCoins: 11, active: true,
  sortOrder: 4, version: 1, sampleKey: 'private-sample', createdAt: now, updatedAt: now,
};
const redemption: ShopRedemption & { user: { email: string } } = {
  id: 'request', userId: 'child', itemId: item.id, status: 'REJECTED',
  tier: 'WEEK', periodKey: '2026-W49', coinsSpent: 11, priceVndAtRequest: 10001,
  itemSnapshot: {
    title: 'Tên trước khi sửa', tier: 'WEEK', priceVnd: 10001, priceCoins: 11,
    nested: { priceVnd: 17222 }, extra: 'private',
  },
  requestId: 'uuid', itemVersionAtRequest: 0, requestedAt: now, approvedAt: null,
  rejectedAt: now, fulfilledAt: null, cancelledAt: null, decidedAt: now,
  decidedById: 'admin', rejectionReason: 'Lý do nội bộ', spendRewardKey: 'SHOP:request',
  refundRewardKey: 'SHOP_REFUND:request', user: { email: 'learner@example.test' },
};

it('maps only approved fields of a student catalog item', () => {
  expect(studentShopItem(item)).toEqual({
    id: 'gift', tier: 'WEEK', title: 'Sách', description: 'Một quyển sách',
    emoji: null, iconKey: 'book', priceCoins: 11, version: 1,
  });
});

it('does not pass VND or arbitrary nested snapshot values or private decisions to students', () => {
  const view = studentShopRedemption(redemption);
  expect(view.itemSnapshot).toEqual({ title: 'Tên trước khi sửa', tier: 'WEEK', priceCoins: 11 });
  expect(JSON.stringify(view)).not.toMatch(/(?:Vnd|17222|10001|learner@|Lý do nội bộ|SHOP_REFUND)/);
});

it('provides the original VND and decision only in the admin view', () => {
  expect(adminShopRedemption(redemption)).toMatchObject({
    learnerName: 'learner', decidedById: 'admin', rejectionReason: 'Lý do nội bộ',
    itemSnapshot: { title: 'Tên trước khi sửa', priceVnd: 10001 },
  });
  expect(JSON.stringify(adminShopRedemption(redemption))).not.toMatch(/@example\.test|nested/);
});
