import { randomUUID } from 'node:crypto';
import { Prisma, Role, ShopItem, ShopRedemption, ShopRedemptionStatus, ShopTier } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { shopItemCreateInput, shopItemEditInput, shopRequestInput } from '../validators/shopValidators';
import { shopPeriodKeys, shopTiers } from './shopPeriods';
import { quoteShopItem, readShopPolicy, ShopError } from './shopPolicy';
import { adminShopRedemption, ShopItemSnapshot, studentShopItem, studentShopRedemption } from './shopViews';

type Tx = Prisma.TransactionClient;
type RequestInput = z.infer<typeof shopRequestInput>;
type CreateItem = z.infer<typeof shopItemCreateInput>;
type EditItem = z.infer<typeof shopItemEditInput>;
type Cursor = Pick<ShopRedemption, 'requestedAt' | 'id'>;
type Page = { before?: Cursor; limit: number };
type Decision =
  | { action: 'cancel'; studentId: string }
  | { action: 'approve' | 'fulfill'; adminId: string }
  | { action: 'reject'; adminId: string; reason: string };

const quotaStatuses: ShopRedemptionStatus[] = ['REQUESTED', 'APPROVED', 'FULFILLED'];
const committedStatuses: ShopRedemptionStatus[] = ['APPROVED', 'FULFILLED'];
const expectedStatuses: Record<Decision['action'], ShopRedemptionStatus[]> = {
  cancel: ['REQUESTED'], approve: ['REQUESTED'], reject: ['REQUESTED', 'APPROVED'], fulfill: ['APPROVED'],
};
const adminRelation = { user: { select: { email: true } } } satisfies Prisma.ShopRedemptionInclude;
const pageOrder = [{ requestedAt: 'desc' }, { id: 'desc' }] satisfies Prisma.ShopRedemptionOrderByWithRelationInput[];

function redemptionMissing() {
  return new ShopError(404, 'SHOP_REQUEST_NOT_FOUND', 'Không tìm thấy yêu cầu đổi quà.');
}

function itemChanged() {
  return new ShopError(409, 'SHOP_OFFER_CHANGED', 'Thông tin quà đã thay đổi. Hãy tải lại và xác nhận.');
}

async function lockUser(tx: Tx, userId: string) {
  const [user] = await tx.$queryRaw<{ role: Role; coinBalance: number }[]>`
    SELECT role, coin_balance AS "coinBalance" FROM users WHERE id = ${userId} FOR UPDATE
  `;
  if (!user) throw new ShopError(401, 'SHOP_ACCOUNT_NOT_FOUND', 'Tài khoản không còn hoạt động.');
  return user;
}

function requireStudent(user: { role: Role }) {
  if (user.role !== 'STUDENT') throw new ShopError(403, 'SHOP_FORBIDDEN', 'Bạn không có quyền dùng Cửa hàng.');
}

function verifyIcon(item: Pick<ShopItem, 'emoji' | 'iconKey'>) {
  if ((item.emoji === null) === (item.iconKey === null)) {
    throw new ShopError(400, 'SHOP_ICON_REQUIRED', 'Hãy chọn một emoji hoặc một biểu tượng.');
  }
}

function periodWhere(keys: Record<ShopTier, string>): Prisma.ShopRedemptionWhereInput {
  return { OR: shopTiers.map(tier => ({ tier, periodKey: keys[tier] })) };
}

function beforeWhere(cursor?: Cursor): Prisma.ShopRedemptionWhereInput {
  if (!cursor) return {};
  const { id, requestedAt } = cursor;
  return { OR: [{ requestedAt: { lt: requestedAt } }, { requestedAt, id: { lt: id } }] };
}

function pageResults<T extends Cursor, Result>(rows: T[], limit: number, view: (row: T) => Result) {
  const items = rows.slice(0, limit);
  const last = items[items.length - 1];
  return {
    items: items.map(view),
    next: rows.length > limit ? last.requestedAt.toISOString() + '|' + last.id : null,
  };
}

function transitionFields(decision: Decision, now: Date): Prisma.ShopRedemptionUncheckedUpdateManyInput {
  switch (decision.action) {
    case 'cancel': return { status: 'CANCELLED', cancelledAt: now };
    case 'approve': return { status: 'APPROVED', approvedAt: now, decidedById: decision.adminId, decidedAt: now };
    case 'reject': return {
      status: 'REJECTED', rejectedAt: now, decidedById: decision.adminId, decidedAt: now, rejectionReason: decision.reason,
    };
    case 'fulfill': return { status: 'FULFILLED', fulfilledAt: now, decidedById: decision.adminId, decidedAt: now };
  }
}

export class ShopService {
  constructor(private readonly now = () => new Date()) {}

  async studentCatalog(userId: string, tier?: ShopTier) {
    return prisma.$transaction(async tx => {
      const keys = shopPeriodKeys(this.now());
      const [policy, user, items, used] = await Promise.all([
        readShopPolicy(tx),
        tx.user.findUnique({ where: { id: userId }, select: { coinBalance: true } }),
        tx.shopItem.findMany({ where: { active: true, tier }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
        tx.shopRedemption.groupBy({
          by: ['tier'], where: { userId, status: { in: quotaStatuses }, ...periodWhere(keys) }, _count: { _all: true },
        }),
      ]);
      if (!user) throw new ShopError(401, 'SHOP_ACCOUNT_NOT_FOUND', 'Tài khoản không còn hoạt động.');
      const counts = new Map(used.map(row => [row.tier, row._count._all]));
      return {
        coins: user.coinBalance,
        items: items.map(studentShopItem),
        limits: shopTiers.map(tier => ({
          tier, periodKey: keys[tier], limit: policy.tiers[tier].maxPerPeriod,
          remaining: Math.max(0, policy.tiers[tier].maxPerPeriod - (counts.get(tier) ?? 0)),
        })),
      };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async request(userId: string, input: RequestInput) {
    return prisma.$transaction(async tx => {
      const user = await lockUser(tx, userId);
      requireStudent(user);
      const existing = await tx.shopRedemption.findUnique({
        where: { userId_requestId: { userId, requestId: input.requestId } },
      });
      if (existing) {
        if (existing.itemId !== input.itemId || existing.itemVersionAtRequest !== input.itemVersion) {
          throw new ShopError(409, 'SHOP_REQUEST_ID_REUSED', 'Mã yêu cầu đã được dùng cho yêu cầu khác.');
        }
        return { created: false, coins: user.coinBalance, redemption: studentShopRedemption(existing) };
      }

      const policy = await readShopPolicy(tx, true);
      // Lock after the policy so repricing, edits and deactivation cannot invalidate an accepted snapshot.
      const [offered] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM shop_items WHERE id = ${input.itemId} FOR SHARE
      `;
      if (!offered) throw new ShopError(404, 'SHOP_ITEM_NOT_FOUND', 'Không tìm thấy quà.');
      const item = await tx.shopItem.findUniqueOrThrow({ where: { id: offered.id } });
      if (!item.active) throw new ShopError(409, 'SHOP_ITEM_INACTIVE', 'Quà này hiện không nhận yêu cầu.');
      if (item.version !== input.itemVersion) throw itemChanged();

      const requestedAt = this.now();
      const periodKey = shopPeriodKeys(requestedAt)[item.tier];
      const used = await tx.shopRedemption.count({
        where: { userId, tier: item.tier, periodKey, status: { in: quotaStatuses } },
      });
      if (used >= policy.tiers[item.tier].maxPerPeriod) {
        throw new ShopError(409, 'SHOP_LIMIT_REACHED', 'Bạn đã dùng hết hạn mức của kỳ này.');
      }
      const charged = await tx.user.updateMany({
        where: { id: userId, coinBalance: { gte: item.priceCoins } },
        data: { coinBalance: { decrement: item.priceCoins } },
      });
      if (charged.count !== 1) throw new ShopError(409, 'SHOP_INSUFFICIENT_COINS', 'Bạn chưa đủ Đô la Đạt.');

      const id = randomUUID();
      const spendRewardKey = 'SHOP:' + id;
      const { title, tier, priceVnd, priceCoins } = item;
      const itemSnapshot: ShopItemSnapshot = { title, tier, priceVnd, priceCoins };
      const redemption = await tx.shopRedemption.create({ data: {
        id, userId, itemId: item.id, tier, periodKey, coinsSpent: priceCoins, priceVndAtRequest: priceVnd,
        itemSnapshot, requestedAt, requestId: input.requestId, itemVersionAtRequest: item.version, spendRewardKey,
      } });
      await tx.coinTransaction.create({ data: {
        userId, amount: -priceCoins, source: 'SHOP', referenceId: id, rewardKey: spendRewardKey, reason: 'Xin đổi quà',
      } });
      return { created: true, coins: user.coinBalance - priceCoins, redemption: studentShopRedemption(redemption) };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
  }

  async studentHistory(userId: string, { before, limit }: Page) {
    const rows = await prisma.shopRedemption.findMany({
      where: { userId, ...beforeWhere(before) }, orderBy: pageOrder, take: limit + 1,
    });
    return pageResults(rows, limit, studentShopRedemption);
  }

  async studentDetail(userId: string, id: string) {
    const row = await prisma.shopRedemption.findFirst({ where: { id, userId } });
    if (!row) throw redemptionMissing();
    return studentShopRedemption(row);
  }

  async cancel(userId: string, id: string) {
    const { row, coins } = await this.transition(id, { action: 'cancel', studentId: userId });
    return { redemption: studentShopRedemption(row), coins };
  }

  async adminCatalog(tier?: ShopTier) {
    return prisma.$transaction(async tx => {
      const [policy, items] = await Promise.all([
        readShopPolicy(tx),
        tx.shopItem.findMany({ where: { tier }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
      ]);
      return { items, policy };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async createItem(input: CreateItem) {
    verifyIcon(input);
    return prisma.$transaction(async tx => {
      const policy = await readShopPolicy(tx, true);
      const priceCoins = quoteShopItem(policy, input.tier, input.priceVnd);
      return tx.shopItem.create({ data: { ...input, priceCoins } });
    });
  }

  async editItem(id: string, { version, ...patch }: EditItem) {
    return prisma.$transaction(async tx => {
      const policy = await readShopPolicy(tx, true);
      const item = await tx.shopItem.findUnique({ where: { id } });
      if (!item) throw new ShopError(404, 'SHOP_ITEM_NOT_FOUND', 'Không tìm thấy quà.');
      if (item.version !== version) throw itemChanged();
      const changes = { ...item, ...patch };
      verifyIcon(changes);
      const priceCoins = quoteShopItem(policy, changes.tier, changes.priceVnd);
      const updated = await tx.shopItem.updateMany({
        where: { id, version }, data: { ...patch, priceCoins, version: { increment: 1 } },
      });
      if (updated.count !== 1) throw itemChanged();
      return tx.shopItem.findUniqueOrThrow({ where: { id } });
    });
  }

  async adminQueue({ before, limit, status }: Page & { status?: ShopRedemptionStatus }) {
    const rows = await prisma.shopRedemption.findMany({
      where: { status, ...beforeWhere(before) }, include: adminRelation, orderBy: pageOrder, take: limit + 1,
    });
    return pageResults(rows, limit, adminShopRedemption);
  }

  async adminDetail(id: string) {
    const row = await prisma.shopRedemption.findUnique({ where: { id }, include: adminRelation });
    if (!row) throw redemptionMissing();
    return adminShopRedemption(row);
  }

  async moderate(id: string, decision: Exclude<Decision, { action: 'cancel' }>) {
    const { row } = await this.transition(id, decision);
    return adminShopRedemption(row);
  }

  async adminSummary() {
    return prisma.$transaction(async tx => {
      const keys = shopPeriodKeys(this.now());
      const [pendingCount, totals] = await Promise.all([
        tx.shopRedemption.count({ where: { status: 'REQUESTED' } }),
        tx.shopRedemption.groupBy({
          by: ['tier'], where: { status: { in: committedStatuses }, ...periodWhere(keys) },
          _sum: { priceVndAtRequest: true },
        }),
      ]);
      const committed = new Map(totals.map(row => [row.tier, row._sum.priceVndAtRequest]));
      return {
        pendingCount,
        periods: shopTiers.map(tier => ({ tier, periodKey: keys[tier], committedVnd: committed.get(tier) ?? 0 })),
      };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  private async transition(id: string, decision: Decision) {
    return prisma.$transaction(async tx => {
      const userId = decision.action === 'cancel' ? decision.studentId : undefined;
      const target = await tx.shopRedemption.findFirst({ where: { id, userId }, select: { userId: true } });
      if (!target) throw redemptionMissing();

      const user = await lockUser(tx, target.userId);
      if (decision.action === 'cancel') requireStudent(user);
      const current = await tx.shopRedemption.findFirstOrThrow({
        where: { id, userId: target.userId },
      });
      if (!expectedStatuses[decision.action].includes(current.status)) {
        throw new ShopError(409, 'SHOP_STATUS_CONFLICT', 'Trạng thái yêu cầu đã thay đổi.');
      }

      const refund = decision.action === 'reject' || decision.action === 'cancel';
      const refundRewardKey = refund ? 'SHOP_REFUND:' + id : null;
      const updated = await tx.shopRedemption.updateMany({
        where: { id, userId: target.userId, status: current.status },
        data: { ...transitionFields(decision, this.now()), refundRewardKey },
      });
      if (updated.count !== 1) throw new ShopError(409, 'SHOP_STATUS_CONFLICT', 'Trạng thái yêu cầu đã thay đổi.');

      if (refundRewardKey) {
        await tx.coinTransaction.create({ data: {
          userId: target.userId, amount: current.coinsSpent, source: 'SHOP_REFUND',
          rewardKey: refundRewardKey, referenceId: id, reason: 'Hoàn Đô la Đạt đổi quà',
        } });
        await tx.user.update({ where: { id: target.userId }, data: { coinBalance: { increment: current.coinsSpent } } });
      }
      const row = await tx.shopRedemption.findUniqueOrThrow({ where: { id }, include: adminRelation });
      return { row, coins: user.coinBalance + (refund ? current.coinsSpent : 0) };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
  }
}
