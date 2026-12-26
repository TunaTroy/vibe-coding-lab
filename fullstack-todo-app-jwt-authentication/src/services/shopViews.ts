import { ShopItem, ShopRedemption, ShopTier } from '@prisma/client';

export type ShopItemSnapshot = { title: string; tier: ShopTier; priceCoins: number; priceVnd: number };

export function studentShopItem(item: ShopItem) {
  return {
    id: item.id, tier: item.tier, title: item.title, description: item.description,
    emoji: item.emoji, iconKey: item.iconKey, priceCoins: item.priceCoins, version: item.version,
  };
}

export function studentShopRedemption(row: ShopRedemption) {
  const { title, tier, priceCoins } = row.itemSnapshot as ShopItemSnapshot;
  return {
    id: row.id, itemId: row.itemId, status: row.status, tier: row.tier, periodKey: row.periodKey,
    coinsSpent: row.coinsSpent, itemSnapshot: { title, tier, priceCoins },
    requestedAt: row.requestedAt, approvedAt: row.approvedAt, fulfilledAt: row.fulfilledAt,
    rejectedAt: row.rejectedAt, cancelledAt: row.cancelledAt,
  };
}

export function adminShopRedemption(row: ShopRedemption & { user: { email: string } }) {
  const { priceVnd } = row.itemSnapshot as ShopItemSnapshot;
  const details = studentShopRedemption(row);
  return {
    ...details, itemSnapshot: { ...details.itemSnapshot, priceVnd },
    userId: row.userId, learnerName: row.user.email.split('@')[0],
    decidedAt: row.decidedAt, decidedById: row.decidedById, rejectionReason: row.rejectionReason,
  };
}
