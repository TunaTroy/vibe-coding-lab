import { ShopRedemptionStatus, ShopTier } from '@prisma/client';
import { z } from 'zod';
import { maxShopInteger } from '../services/shopPolicy';

const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const nonnegativeInteger = z.number().int().min(0).max(maxShopInteger);
const positiveInteger = nonnegativeInteger.positive();
const plainText = (maximum: number) => z.string().trim().min(1).max(maximum)
  .refine(value => !/(?:https?:|www\.|<|>)/iu.test(value), 'Chỉ nhập văn bản, không kèm liên kết.');
const catalogText = (maximum: number) => plainText(maximum)
  .refine(value => !/(?:₫|\bVND\b|VNĐ|\p{N}[\s.,\p{N}]*(?:đồng|đ(?![\p{L}\p{N}])))/iu.test(value),
    'Nhập giá VND trong ô giá dành cho quản trị.');
const iconKey = z.enum(['book', 'star', 'trophy', 'flag', 'medal', 'target']);
const emoji = z.string().trim().max(24)
  .regex(/^\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]*$/u);

export const shopIdParams = z.object({ id }).strict();
export const emptyShopInput = z.object({}).strict();
export const shopCatalogQuery = z.object({ tier: z.nativeEnum(ShopTier).optional() }).strict();
export const shopRequestInput = z.object({
  itemId: id, itemVersion: nonnegativeInteger, requestId: z.string().uuid().transform(value => value.toLowerCase()),
}).strict();

const cursor = z.string().max(110).transform(value => value.split('|'))
  .pipe(z.tuple([z.string().datetime({ precision: 3 }), id]))
  .transform(([time, id]) => ({ requestedAt: new Date(time), id }));
const page = {
  before: cursor.optional(),
  limit: z.string().regex(/^(?:[1-9]|[1-4][0-9]|50)$/).transform(Number).default('20'),
};
export const shopHistoryQuery = z.object(page).strict();
export const shopAdminQueueQuery = z.object({ ...page, status: z.nativeEnum(ShopRedemptionStatus).optional() }).strict();

const itemFields = z.object({
  tier: z.nativeEnum(ShopTier),
  title: catalogText(80),
  description: catalogText(360),
  priceVnd: positiveInteger,
  emoji: emoji.nullable(),
  iconKey: iconKey.nullable(),
  active: z.boolean(),
  sortOrder: nonnegativeInteger,
});
export const shopItemCreateInput = itemFields.extend({
  emoji: emoji.nullable().default(null),
  iconKey: iconKey.nullable().default(null),
  active: z.boolean().default(false),
  sortOrder: nonnegativeInteger.default(0),
}).strict();
export const shopItemEditInput = itemFields.partial().extend({ version: nonnegativeInteger }).strict()
  .refine(({ version, ...fields }) => Object.keys(fields).length > 0, 'Cần ít nhất một thay đổi.');
export const shopRejectInput = z.object({ reason: plainText(240) }).strict();

export const shopPolicyInput = z.object({
  coinsPer1000Vnd: positiveInteger,
  tiers: z.array(z.object({
    tier: z.nativeEnum(ShopTier), minVnd: positiveInteger, maxVnd: positiveInteger,
    maxPerPeriod: positiveInteger.default(1),
  }).strict()).length(4),
}).strict();
