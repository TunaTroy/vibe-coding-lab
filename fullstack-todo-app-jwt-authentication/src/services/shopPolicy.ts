import { Prisma, PrismaClient, ShopTier, ShopTierPolicy } from '@prisma/client';
import { shopTiers } from './shopPeriods';

export const maxShopInteger = 2_147_483_647;
const settingsId = 1;

export class ShopError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

export type ShopPolicy = {
  coinsPer1000Vnd: number;
  tiers: Record<ShopTier, ShopTierPolicy>;
};

export type ShopPolicyInput = {
  coinsPer1000Vnd: number;
  tiers: ShopTierPolicy[];
};

export function shopPriceCoins(priceVnd: number, coinsPer1000Vnd: number): number {
  if (!Number.isInteger(priceVnd) || priceVnd <= 0 || priceVnd > maxShopInteger ||
      !Number.isInteger(coinsPer1000Vnd) || coinsPer1000Vnd <= 0 || coinsPer1000Vnd > maxShopInteger) {
    throw new ShopError(400, 'SHOP_PRICE_INVALID', 'Giá và tỷ giá phải là số nguyên dương hợp lệ.');
  }
  const coins = (BigInt(priceVnd) * BigInt(coinsPer1000Vnd) + 999n) / 1000n;
  if (coins > BigInt(maxShopInteger)) {
    throw new ShopError(400, 'SHOP_PRICE_LIMIT', 'Giá Đô la Đạt vượt giới hạn.');
  }
  return Number(coins);
}

export function quoteShopItem(policy: ShopPolicy, tier: ShopTier, priceVnd: number): number {
  const limits = policy.tiers[tier];
  if (priceVnd < limits.minVnd || priceVnd > limits.maxVnd) {
    throw new ShopError(400, 'SHOP_OUTSIDE_TIER', 'Giá VND nằm ngoài khoảng của mức quà.');
  }
  return shopPriceCoins(priceVnd, policy.coinsPer1000Vnd);
}

export async function readShopPolicy(tx: Prisma.TransactionClient, lock = false): Promise<ShopPolicy> {
  // Shared by requests and catalog edits. Policy changes take the exclusive lock first.
  const settings = lock
    ? (await tx.$queryRaw<{ coinsPer1000Vnd: number }[]>`
        SELECT coins_per_1000_vnd AS "coinsPer1000Vnd" FROM shop_settings WHERE id = ${settingsId} FOR SHARE
      `)[0]
    : await tx.shopSettings.findUnique({ where: { id: settingsId } });
  const tiers = await tx.shopTierPolicy.findMany();
  if (!settings || tiers.length !== shopTiers.length) {
    throw new ShopError(503, 'SHOP_NOT_CONFIGURED', 'Cửa hàng đang được chuẩn bị.');
  }
  return { coinsPer1000Vnd: settings.coinsPer1000Vnd, tiers: Object.fromEntries(tiers.map(tier => [tier.tier, tier])) as ShopPolicy['tiers'] };
}

export async function setShopPolicy(db: PrismaClient, input: ShopPolicyInput) {
  const { coinsPer1000Vnd } = input;
  const tiers = new Map(input.tiers.map(tier => [tier.tier, tier]));
  if (input.tiers.length !== shopTiers.length || tiers.size !== shopTiers.length) {
    throw new ShopError(400, 'SHOP_TIERS_REQUIRED', 'Cần đúng một cấu hình cho mỗi mức quà.');
  }
  let previousMax = 0;
  for (const name of shopTiers) {
    const tier = tiers.get(name)!;
    if (!Number.isInteger(tier.minVnd) || tier.minVnd <= previousMax || tier.maxVnd < tier.minVnd ||
        !Number.isInteger(tier.maxPerPeriod) || tier.maxPerPeriod < 1 || tier.maxPerPeriod > maxShopInteger) {
      throw new ShopError(400, 'SHOP_TIER_INVALID', 'Khoảng VND phải tăng dần, không chồng lấn và hạn mức phải dương.');
    }
    shopPriceCoins(tier.maxVnd, coinsPer1000Vnd);
    previousMax = tier.maxVnd;
  }
  return db.$transaction(async tx => {
    await tx.shopSettings.upsert({
      where: { id: settingsId },
      create: { id: settingsId, coinsPer1000Vnd },
      update: { coinsPer1000Vnd },
    });
    for (const [tier, { minVnd, maxVnd, maxPerPeriod }] of tiers) {
      const limits = { minVnd, maxVnd, maxPerPeriod };
      await tx.shopTierPolicy.upsert({ where: { tier }, create: { tier, ...limits }, update: limits });
    }
    const policy = await readShopPolicy(tx);
    const items = await tx.shopItem.findMany({
      where: { active: true }, select: { id: true, tier: true, title: true, priceVnd: true, priceCoins: true },
    });
    let repriced = 0;
    for (const item of items) {
      const limits = policy.tiers[item.tier];
      if (item.priceVnd < limits.minVnd || item.priceVnd > limits.maxVnd) {
        throw new ShopError(409, 'SHOP_ACTIVE_ITEM_OUTSIDE_TIER', `Quà đang bán nằm ngoài khoảng mới: ${item.title} (${item.id}).`);
      }
      const priceCoins = quoteShopItem(policy, item.tier, item.priceVnd);
      if (priceCoins === item.priceCoins) continue;
      await tx.shopItem.update({ where: { id: item.id }, data: { priceCoins, version: { increment: 1 } } });
      repriced++;
    }
    return { repriced, policy };
  });
}
