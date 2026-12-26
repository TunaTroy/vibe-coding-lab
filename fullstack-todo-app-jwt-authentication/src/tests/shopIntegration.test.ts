import { Role, ShopItem, ShopTier, User } from '@prisma/client';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { shopPeriodKeys } from '../services/shopPeriods';
import { setShopPolicy, ShopPolicyInput } from '../services/shopPolicy';
import { ShopService } from '../services/shopService';

const crypto = require('node:crypto') as typeof import('node:crypto');
const studentPath = '/api/shop';
const adminPath = '/api/admin/shop';
const defaults: ShopPolicyInput = {
  coinsPer1000Vnd: 1,
  tiers: [
    { tier: 'WEEK', minVnd: 10000, maxVnd: 99000, maxPerPeriod: 1 },
    { tier: 'MONTH', minVnd: 100000, maxVnd: 999000, maxPerPeriod: 1 },
    { tier: 'QUARTER', minVnd: 1000000, maxVnd: 2999000, maxPerPeriod: 1 },
    { tier: 'YEAR', minVnd: 3000000, maxVnd: 9999000, maxPerPeriod: 1 },
  ],
};
let student: User, other: User, admin: User, teacher: User;
let userIds: string[] = [];
let catalogIds: string[] = [];
let safeDatabase = false;

const session = (user: User, role = user.role) => 'token=' + jwt.sign({
  sub: user.id, email: user.email, role,
}, env.JWT_SECRET);
const offer = (item: Pick<ShopItem, 'id' | 'version'>, requestId: string = crypto.randomUUID()) => ({
  itemId: item.id, itemVersion: item.version, requestId,
});
const createRequest = (body: ReturnType<typeof offer>, actor = student) =>
  request(app).post(studentPath + '/redemptions').set('Cookie', session(actor)).send(body);
const cancel = (id: string, actor = student) =>
  request(app).post(studentPath + '/redemptions/' + id + '/cancel').set('Cookie', session(actor));
const action = (id: string, verb: string, body?: object) => {
  const call = request(app).post(adminPath + '/redemptions/' + id + '/' + verb).set('Cookie', session(admin));
  return body ? call.send(body) : call;
};
const catalog = (actor = student) => request(app).get(studentPath + '/items').set('Cookie', session(actor));
const summary = () => request(app).get(adminPath + '/summary').set('Cookie', session(admin));
const balance = async (user = student) => (await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).coinBalance;
const ledger = (user = student) => prisma.coinTransaction.findMany({
  where: { userId: user.id, source: { in: ['SHOP', 'SHOP_REFUND'] } }, orderBy: { amount: 'asc' },
});
const gift = (tier: ShopTier = 'WEEK', priceVnd = defaults.tiers.find(row => row.tier === tier)!.minVnd) => ({
  tier, title: 'Quà thử nghiệm', description: 'Phần quà không có liên kết.',
  iconKey: 'book', priceVnd, active: true,
});

async function createGift(tier: ShopTier = 'WEEK', priceVnd?: number): Promise<ShopItem> {
  const response = await request(app).post(adminPath + '/items').set('Cookie', session(admin))
    .send(gift(tier, priceVnd)).expect(201);
  catalogIds.push(response.body.id);
  return response.body;
}

beforeAll(async () => {
  const url = new URL(env.DATABASE_URL);
  expect(url.hostname).toBe('localhost');
  expect(url.port).toBe('5432');
  expect(url.pathname).toMatch(/^\/todo_app_coin_test_\d+$/);
  const [db] = await prisma.$queryRaw<{ name: string; address: string; port: number; schema: string }[]>
    `SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
  expect(db).toMatchObject({ name: url.pathname.slice(1), port: 5432, schema: 'public' });
  expect(['::1/128', '127.0.0.1/32']).toContain(db.address);
  safeDatabase = true;
});

beforeEach(async () => {
  if (!safeDatabase) throw new Error('Verified disposable database required.');
  await setShopPolicy(prisma, defaults);
  userIds = [];
  catalogIds = [];
  [student, other, admin, teacher] = await Promise.all(([Role.STUDENT, Role.STUDENT, Role.ADMIN, Role.TEACHER]).map(async role => {
    const user = await prisma.user.create({ data: { role, email: 'shop-' + crypto.randomUUID() + '@example.test', coinBalance: 10000 } });
    userIds.push(user.id);
    return user;
  }));
});

afterEach(async () => {
  jest.restoreAllMocks();
  if (!safeDatabase) return;
  await prisma.shopRedemption.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.shopItem.deleteMany({ where: { id: { in: catalogIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
});

afterAll(async () => {
  if (safeDatabase) {
    await prisma.shopTierPolicy.deleteMany();
    await prisma.shopSettings.deleteMany();
  }
  await prisma.$disconnect();
});

it('uses current DB roles and protects private catalog data', async () => {
  const item = await createGift('WEEK', 10001);
  await request(app).get(studentPath + '/items').expect(401);
  await catalog(admin).expect(403);
  await catalog(teacher).expect(403);
  await request(app).get(adminPath + '/items').set('Cookie', session(student, 'ADMIN')).expect(403);
  await request(app).get(adminPath + '/items').set('Cookie', session(teacher)).expect(403);

  const authorized = await request(app).get(adminPath + '/items').query({ tier: 'WEEK' })
    .set('Cookie', session(admin, 'STUDENT')).expect('Cache-Control', 'private, no-store').expect(200);
  expect(authorized.body.policy.coinsPer1000Vnd).toBe(1);
  expect(authorized.body.items[0]).toMatchObject({ id: item.id, priceVnd: 10001, priceCoins: 11 });

  const visible = await catalog().query({ tier: 'WEEK' }).expect('Cache-Control', 'private, no-store').expect(200);
  expect(visible.body.items).toHaveLength(1);
  expect(visible.body.items[0]).toMatchObject({ id: item.id, priceCoins: 11 });
  expect(visible.body.limits).toHaveLength(4);
  expect(JSON.stringify(visible.body)).not.toMatch(/Vnd|10001|coinsPer1000|sampleKey/i);
  await prisma.user.update({ where: { id: student.id }, data: { role: 'TEACHER' } });
  await catalog().expect(403);
});

it('charges exactly once for concurrent identical requests and rejects different data under the same UUID', async () => {
  const item = await createGift();
  const otherItem = await createGift();
  const input = offer(item);
  const results = await Promise.all([createRequest(input), createRequest(input)]);
  expect(results.map(result => result.status).sort()).toEqual([200, 201]);
  expect(results[0].body.redemption.id).toEqual(results[1].body.redemption.id);
  expect(results[0].body.coins).toBe(9990);
  await createRequest({ ...input, requestId: input.requestId.toUpperCase() }).expect(200);
  await createRequest(offer(otherItem, input.requestId)).expect(409).expect(({ body }) => {
    expect(body.code).toBe('SHOP_REQUEST_ID_REUSED');
  });
  await createRequest({ ...input, itemVersion: 1 }).expect(409);
  const id = results[0].body.redemption.id;
  expect(await ledger()).toMatchObject([{ rewardKey: 'SHOP:' + id, amount: -10, referenceId: id }]);
  expect(await prisma.shopRedemption.count({ where: { userId: student.id } })).toBe(1);
  expect(await balance()).toBe(9990);
});

it('serializes two distinct UUIDs for the final slot and prevents negative balances', async () => {
  const item = await createGift();
  const second = await createGift();
  await prisma.user.update({ where: { id: student.id }, data: { coinBalance: 10 } });
  const results = await Promise.all([createRequest(offer(item)), createRequest(offer(second))]);
  expect(results.map(result => result.status).sort()).toEqual([201, 409]);
  expect(results.find(result => result.status === 409)?.body.code).toBe('SHOP_LIMIT_REACHED');
  expect(await balance()).toBe(0);
  expect(await ledger()).toMatchObject([{ amount: -10 }]);
  const month = await createGift('MONTH');
  await createRequest(offer(month)).expect(409).expect(({ body }) => {
    expect(body.code).toBe('SHOP_INSUFFICIENT_COINS');
  });
  expect(await balance()).toBe(0);
  expect(await ledger()).toHaveLength(1);
});

it('honors a configured N above one without changing existing records or granting a third slot', async () => {
  const item = await createGift();
  await setShopPolicy(prisma, { ...defaults, tiers: defaults.tiers.map(row => ({ ...row, maxPerPeriod: 2 })) });
  const results = await Promise.all([createRequest(offer(item)), createRequest(offer(item)), createRequest(offer(item))]);
  expect(results.map(result => result.status).sort()).toEqual([201, 201, 409]);
  expect(await balance()).toBe(9980);
  expect(await ledger()).toHaveLength(2);
  const state = await catalog().expect(200);
  expect(state.body.limits[0]).toMatchObject({ limit: 2, remaining: 0 });
});

it('limits balance across concurrent requests in different tiers and a Freeze purchase', async () => {
  const week = await createGift();
  const month = await createGift('MONTH');
  await prisma.user.update({ where: { id: student.id }, data: { coinBalance: 100 } });
  const results = await Promise.all([
    createRequest(offer(month)), createRequest(offer(week)),
    request(app).post('/api/streak/freeze/buy').set('Cookie', session(student)).send({ requestId: crypto.randomUUID() }),
  ]);
  expect(results.filter(result => result.status < 400)).toHaveLength(1);
  const transactions = await prisma.coinTransaction.findMany({ where: { userId: student.id } });
  expect(transactions).toHaveLength(1);
  expect(await balance()).toBe(100 + transactions[0].amount);
  expect(await balance()).toBeGreaterThanOrEqual(0);
});

it('scopes detail, history and cancellation and does not disclose hidden amounts even after rejection', async () => {
  const item = await createGift('WEEK', 10001);
  const id = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  const path = studentPath + '/redemptions/' + id;
  await request(app).get(path).set('Cookie', session(other)).expect(404);
  await cancel(id, other).expect(404);
  const otherHistory = await request(app).get(studentPath + '/redemptions').set('Cookie', session(other)).expect(200);
  expect(otherHistory.body).toEqual({ items: [], next: null });

  await action(id, 'reject', {}).expect(400);
  await action(id, 'reject', { reason: ' ' }).expect(400);
  await action(id, 'reject', { reason: 'Nội bộ: giá 10001 VND.' }).expect(200);
  const detail = await request(app).get(path).set('Cookie', session(student)).expect('Cache-Control', 'private, no-store').expect(200);
  expect(detail.body).toMatchObject({ id, status: 'REJECTED', itemSnapshot: {
    title: item.title, tier: 'WEEK', priceCoins: 11,
  } });
  const history = await request(app).get(studentPath + '/redemptions').set('Cookie', session(student)).expect(200);
  for (const response of [detail, history]) expect(JSON.stringify(response.body)).not.toMatch(/priceVnd|10001|rejectionReason|SHOP_REFUND/i);
  const adminDetail = await request(app).get(adminPath + '/redemptions/' + id).set('Cookie', session(admin)).expect(200);
  expect(adminDetail.body).toMatchObject({ itemSnapshot: { priceVnd: 10001 }, rejectionReason: 'Nội bộ: giá 10001 VND.' });
  await request(app).get(adminPath + '/redemptions/missing').set('Cookie', session(admin)).expect(404);
});

it('refunds the original coins once when admin rejects an approved request after a price change', async () => {
  const item = await createGift();
  const id = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  await action(id, 'approve').expect(200);
  await cancel(id).expect(409);
  const edited = await request(app).patch(adminPath + '/items/' + item.id).set('Cookie', session(admin))
    .send({ version: item.version, title: 'Quà đã chỉnh', priceVnd: 15050 }).expect(200);
  expect(edited.body).toMatchObject({ priceCoins: 16, version: 1 });
  const results = await Promise.all([
    action(id, 'reject', { reason: 'Chưa phù hợp.' }),
    action(id, 'reject', { reason: 'Chưa phù hợp.' }),
  ]);
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
  expect(results.find(result => result.status === 200)?.body.itemSnapshot)
    .toEqual({ title: item.title, tier: 'WEEK', priceCoins: 10, priceVnd: 10000 });
  const entries = await ledger();
  expect(entries).toMatchObject([
    { amount: -10, source: 'SHOP', rewardKey: 'SHOP:' + id },
    { amount: 10, source: 'SHOP_REFUND', rewardKey: 'SHOP_REFUND:' + id },
  ]);
  expect(await balance() - 10000).toBe(entries.reduce((sum, row) => sum + row.amount, 0));
  await createRequest(offer(edited.body)).expect(201);
});

it('handles competing cancel and reject, releases quota once, and rejects terminal moves', async () => {
  const item = await createGift();
  const id = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  await action(id, 'fulfill').expect(409);
  const results = await Promise.all([cancel(id), action(id, 'reject', { reason: 'Chưa phù hợp.' })]);
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
  expect(await balance()).toBe(10000);
  expect(await ledger()).toMatchObject([{ amount: -10 }, { amount: 10 }]);
  await cancel(id).expect(409);
  await action(id, 'approve').expect(409);
  const newId = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  const cancelled = await cancel(newId).send({}).expect(200);
  expect(cancelled.body).toMatchObject({ coins: 10000, redemption: { status: 'CANCELLED' } });
});

it('keeps fulfilled requests in quota and sums all committed snapshots through pagination', async () => {
  const item = await createGift();
  const one = (await createRequest(offer(item), student).expect(201)).body.redemption.id;
  const two = (await createRequest(offer(item), other).expect(201)).body.redemption.id;
  await createRequest(offer(await createGift('MONTH'))).expect(201);
  await action(one, 'approve').send({}).expect(200);
  await action(one, 'fulfill').expect(200);
  await action(one, 'reject', { reason: 'Muộn.' }).expect(409);
  await createRequest(offer(item), student).expect(409);
  await action(two, 'approve').expect(200);
  const first = await request(app).get(adminPath + '/redemptions').query({ limit: 1, status: 'FULFILLED' })
    .set('Cookie', session(admin)).expect(200);
  expect(first.body).toMatchObject({ items: [{ id: one }], next: null });
  const page = await request(app).get(adminPath + '/redemptions').query({ limit: 1 }).set('Cookie', session(admin)).expect(200);
  expect(page.body.items).toHaveLength(1);
  const following = await request(app).get(adminPath + '/redemptions').query({ limit: 1, before: page.body.next })
    .set('Cookie', session(admin)).expect(200);
  expect(following.body.items[0].id).not.toBe(page.body.items[0].id);
  const adminSummary = await summary().expect(200);
  expect(adminSummary.body).toMatchObject({
    pendingCount: 1, periods: [{ tier: 'WEEK', committedVnd: 20000 }, { tier: 'MONTH', committedVnd: 0 },
      { tier: 'QUARTER', committedVnd: 0 }, { tier: 'YEAR', committedVnd: 0 }],
  });
  const childPage = await request(app).get(studentPath + '/redemptions').query({ limit: 1 })
    .set('Cookie', session(student)).expect(200);
  const childNext = await request(app).get(studentPath + '/redemptions').query({ limit: 1, before: childPage.body.next })
    .set('Cookie', session(student)).expect(200);
  expect(childNext.body).toMatchObject({ items: [{ id: one }], next: null });
});

test.each([
  ['WEEK', '2026-11-29T16:59:00Z', '2026-11-29T17:00:00Z'],
  ['MONTH', '2026-01-31T16:59:00Z', '2026-01-31T17:00:00Z'],
  ['QUARTER', '2026-03-31T16:59:00Z', '2026-03-31T17:00:00Z'],
  ['YEAR', '2025-12-31T16:59:00Z', '2025-12-31T17:00:00Z'],
] as const)('opens a fresh %s quota at the Vietnam boundary', async (tier, before, after) => {
  const item = await createGift(tier);
  const firstDay = new Date(before);
  const nextDay = new Date(after);
  const first = new ShopService(() => firstDay);
  const next = new ShopService(() => nextDay);
  const original = offer(item);
  const old = await first.request(student.id, original);
  await expect(first.request(student.id, offer(item))).rejects.toMatchObject({ code: 'SHOP_LIMIT_REACHED' });
  await next.moderate(old.redemption.id, { action: 'approve', adminId: admin.id });
  const newRequest = await next.request(student.id, offer(item));
  expect(old.redemption.periodKey).toBe(shopPeriodKeys(firstDay)[tier]);
  expect(newRequest.redemption.periodKey).toBe(shopPeriodKeys(nextDay)[tier]);
  expect(old.redemption.periodKey).not.toBe(newRequest.redemption.periodKey);
  expect((await next.request(student.id, original)).redemption.id).toBe(old.redemption.id);
  expect((await next.adminSummary()).periods.find(row => row.tier === tier)?.committedVnd).toBe(0);
  expect(await ledger()).toHaveLength(2);
});

it('validates catalog input, disables offers and does not leak a changed VND quote in the error', async () => {
  const item = await createGift();
  const adminCookie = session(admin);
  await request(app).post(adminPath + '/items').set('Cookie', adminCookie)
    .send({ ...gift(), iconKey: null }).expect(400);
  await request(app).post(adminPath + '/items').set('Cookie', adminCookie)
    .send({ ...gift(), title: 'https://example.invalid' }).expect(400);
  await request(app).post(adminPath + '/items').set('Cookie', adminCookie)
    .send({ ...gift(), priceVnd: 99001 }).expect(400);
  for (const visiblePrice of ['Giá 10.000đ', 'Giá 10 000 VND', 'Giá 10.000 ₫', 'Giá 10000 đồng']) {
    await request(app).post(adminPath + '/items').set('Cookie', adminCookie)
      .send({ ...gift(), description: visiblePrice }).expect(400);
  }
  const patch = (id: string, body: object) => request(app).patch(adminPath + '/items/' + id).set('Cookie', adminCookie).send(body);
  await patch('missing', { version: 0, active: false }).expect(404);
  await patch(item.id, { version: 0 }).expect(400);
  await patch(item.id, { version: 999, active: false }).expect(409);
  await patch(item.id, { version: 0, priceVnd: 37001 }).expect(200);
  const changed = await createRequest(offer(item)).expect(409);
  expect(changed.body.code).toBe('SHOP_OFFER_CHANGED');
  expect(JSON.stringify(changed.body)).not.toMatch(/37001|Vnd/);
  await patch(item.id, { version: 1, active: false }).expect(200);
  await createRequest(offer({ id: item.id, version: 2 })).expect(409).expect(({ body }) => {
    expect(body.code).toBe('SHOP_ITEM_INACTIVE');
  });
  const visible = await catalog().expect(200);
  expect(visible.body.items).toEqual([]);
  await createRequest(offer({ id: 'missing', version: 2 })).expect(404);
  await createRequest({ ...offer(item), requestId: 'invalid' }).expect(400);
  await request(app).get(studentPath + '/redemptions').query({ before: 'broken' }).set('Cookie', session(student)).expect(400);
  await request(app).get(studentPath + '/redemptions').query({ limit: 51 }).set('Cookie', session(student)).expect(400);
  expect(await ledger()).toHaveLength(0);
});

it('rolls back a request after balance and redemption writes if the ledger key is already present', async () => {
  const item = await createGift();
  const input = offer(item);
  const id = crypto.randomUUID();
  await prisma.coinTransaction.create({ data: { userId: student.id, amount: -10, rewardKey: 'SHOP:' + id, reason: 'Collision fixture' } });
  jest.spyOn(crypto, 'randomUUID').mockReturnValueOnce(id);

  const failed = await createRequest(input).expect('Cache-Control', 'private, no-store').expect(500);
  expect(failed.body).toEqual({ message: 'Internal server error.' });
  expect(await balance()).toBe(10000);
  expect(await prisma.shopRedemption.findUnique({ where: { id } })).toBeNull();
  expect(await ledger()).toHaveLength(0);
  await createRequest(input).expect(201);
});

it('rolls back a refund status if the refund ledger insert fails', async () => {
  const item = await createGift();
  const id = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  await prisma.coinTransaction.create({ data: {
    userId: student.id, amount: 10, rewardKey: 'SHOP_REFUND:' + id, reason: 'Collision fixture',
  } });
  await cancel(id).expect(500);
  expect(await prisma.shopRedemption.findUnique({ where: { id } }))
    .toMatchObject({ status: 'REQUESTED', refundRewardKey: null, cancelledAt: null });
  expect(await balance()).toBe(9990);
  expect(await ledger()).toHaveLength(1);
});

it('keeps production Shop routes behind the existing same-origin check', async () => {
  const previous = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    let productionApp!: typeof app;
    jest.isolateModules(() => { productionApp = require('../app').app; });
    expect(productionApp.get('trust proxy')).toBe(1);
    await request(productionApp).get(studentPath + '/items').set('Origin', 'https://other.example.test').expect(403);
    await request(productionApp).post(studentPath + '/redemptions').set('Sec-Fetch-Site', 'cross-site').expect(403);
    await request(productionApp).get(studentPath + '/items').set('Host', 'shop.example.test')
      .set('Origin', 'https://shop.example.test').set('Cookie', session(student)).expect(200);
    await request(productionApp).post(studentPath + '/redemptions').set('Sec-Fetch-Site', 'same-origin').expect(401);
  } finally {
    process.env.NODE_ENV = previous;
  }
});

it('keeps the existing health path available alongside the Shop API', async () => {
  await request(app).get('/health').expect(200, { status: 'ok' });
});

it('does not combine cancellation and approval when two callers race', async () => {
  const item = await createGift();
  const id = (await createRequest(offer(item)).expect(201)).body.redemption.id;
  const results = await Promise.all([cancel(id), action(id, 'approve')]);
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
  const row = await prisma.shopRedemption.findUniqueOrThrow({ where: { id } });
  const entries = await ledger();
  expect(['APPROVED', 'CANCELLED']).toContain(row.status);
  expect(entries).toHaveLength(row.status === 'CANCELLED' ? 2 : 1);
  expect(await balance() - 10000).toBe(entries.reduce((sum, entry) => sum + entry.amount, 0));
});
