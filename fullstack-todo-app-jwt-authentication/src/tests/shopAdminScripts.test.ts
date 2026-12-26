import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { prisma } from '../config/prisma';

const root = resolve(__dirname, '../../..');
const policyScript = resolve(root, 'scripts/admin/set-shop-policy.cjs');
const seedScript = resolve(root, 'scripts/admin/seed-shop-sample.cjs');
const { applyShopPolicy } = require(policyScript) as {
  applyShopPolicy(db: PrismaClient, input: string): Promise<{ repriced: number }>;
};
const { seedShopSamples } = require(seedScript) as {
  seedShopSamples(db: PrismaClient): Promise<{ created: number; skipped: number }>;
};
const policy = {
  coinsPer1000Vnd: 1,
  tiers: [
    { tier: 'WEEK', minVnd: 10000, maxVnd: 99000 },
    { tier: 'MONTH', minVnd: 100000, maxVnd: 999000 },
    { tier: 'QUARTER', minVnd: 1000000, maxVnd: 2999000 },
    { tier: 'YEAR', minVnd: 3000000, maxVnd: 9999000 },
  ],
};
let database = '';
const cli = (path: string, url: string, ...args: string[]) => spawnSync(process.execPath, [path, ...args],
  { cwd: root, env: { ...process.env, DATABASE_URL: url }, encoding: 'utf8', timeout: 20000 },
);

beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  expect([url.hostname, url.port, url.searchParams.get('schema') ?? 'public']).toEqual(['localhost', '5432', 'public']);
  expect(url.pathname).toMatch(/^\/todo_app_coin_test_\d+$/);
  const [db] = await prisma.$queryRaw<{ name: string; address: string; port: number; schema: string }[]>
    `SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
  expect(db).toMatchObject({ name: url.pathname.slice(1), port: 5432, schema: 'public' });
  expect(['::1/128', '127.0.0.1/32']).toContain(db.address);
  database = url.toString();
});

beforeEach(async () => {
  if (!database) throw new Error('Verified disposable database required.');
});

afterEach(async () => {
  if (!database) return;
  await prisma.shopItem.deleteMany({ where: { sampleKey: { startsWith: 'shop-sample-' } } });
  await prisma.shopTierPolicy.deleteMany();
  await prisma.shopSettings.deleteMany();
});

afterAll(() => prisma.$disconnect());

it('requires an explicit destination and has no execution side effects on import', () => {
  expect(cli(policyScript, '', JSON.stringify(policy))).toMatchObject({ status: 1, stdout: '' });
  expect(cli(seedScript, '')).toMatchObject({ status: 1, stdout: '' });
  const imported = spawnSync(process.execPath, ['-e', 'require(process.argv[1]); require(process.argv[2])', policyScript, seedScript], {
    cwd: root, env: { ...process.env, DATABASE_URL: '' }, encoding: 'utf8',
  });
  expect(imported).toMatchObject({ status: 0, stdout: '', stderr: '' });
});

it('configures approved input and manually seeds twelve inactive sample gifts with no duplicates', async () => {
  const configured = cli(policyScript, database, JSON.stringify(policy));
  expect(configured.status).toBe(0);
  expect(JSON.parse(configured.stdout)).toMatchObject({
    repriced: 0, policy: { coinsPer1000Vnd: 1, tiers: { WEEK: { minVnd: 10000, maxVnd: 99000, maxPerPeriod: 1 } } },
  });
  const seeded = cli(seedScript, database);
  expect(seeded.status).toBe(0);
  expect(JSON.parse(seeded.stdout)).toEqual({ created: 12, skipped: 0 });
  const examples = await prisma.shopItem.findMany({ where: { sampleKey: { not: null } } });
  for (const range of policy.tiers) {
    const items = examples.filter(item => item.tier === range.tier);
    expect(items).toHaveLength(3);
    for (const item of items) {
      expect(item).toMatchObject({ active: false, title: expect.stringContaining('(mẫu)') });
      expect(item.priceVnd).toBeGreaterThanOrEqual(range.minVnd);
      expect(item.priceVnd).toBeLessThanOrEqual(range.maxVnd);
      expect(item.priceCoins).toBe(Math.ceil(item.priceVnd / 1000));
    }
  }
  const { id } = examples[0];
  await prisma.shopItem.update({ where: { id }, data: { title: 'Quà đã chỉnh', sortOrder: 5 } });
  expect(await seedShopSamples(prisma)).toEqual({ created: 0, skipped: 12 });
  expect(await prisma.shopItem.findUnique({ where: { id } })).toMatchObject({ title: 'Quà đã chỉnh', sortOrder: 5 });
}, 40000);

it('rejects invalid configuration and has a readable error when seeding without policy', async () => {
  await expect(applyShopPolicy(prisma, '{')).rejects.toThrow(SyntaxError);
  await expect(applyShopPolicy(prisma, JSON.stringify({ ...policy, coinsPer1000Vnd: 0 }))).rejects.toMatchObject({ name: 'ZodError' });
  const invalid = cli(policyScript, database, '{"bad":"payload"}');
  expect(invalid).toMatchObject({ status: 1, stderr: expect.stringContaining('Invalid Shop policy JSON.') });
  await expect(seedShopSamples(prisma)).rejects.toMatchObject({ code: 'SHOP_NOT_CONFIGURED' });
  expect(cli(seedScript, database)).toMatchObject({ status: 1, stderr: expect.stringContaining('Set the Shop policy') });
  expect(await prisma.shopItem.count({ where: { sampleKey: { not: null } } })).toBe(0);
}, 40000);

it('changes active offers and rolls everything back if the new bounds exclude one', async () => {
  await applyShopPolicy(prisma, JSON.stringify(policy));
  await seedShopSamples(prisma);
  const target = await prisma.shopItem.findFirstOrThrow({ where: { sampleKey: { not: null }, tier: 'WEEK', priceVnd: 10000 } });
  await prisma.shopItem.update({ where: { id: target.id }, data: { active: true } });
  const doubled = { ...policy, coinsPer1000Vnd: 2 };
  expect(await applyShopPolicy(prisma, JSON.stringify(doubled))).toMatchObject({ repriced: 1 });
  expect(await prisma.shopItem.findUnique({ where: { id: target.id } })).toMatchObject({ version: 1, priceCoins: 20 });
  const excluded = { ...policy, tiers: policy.tiers.map(row => row.tier === 'WEEK' ? { ...row, minVnd: 10001 } : row) };
  await expect(applyShopPolicy(prisma, JSON.stringify(excluded))).rejects.toMatchObject({ status: 409 });
  expect(await prisma.shopSettings.findUnique({ where: { id: 1 } })).toMatchObject({ coinsPer1000Vnd: 2 });
  expect(await prisma.shopTierPolicy.findUnique({ where: { tier: 'WEEK' } })).toMatchObject({ minVnd: 10000 });
  expect(await prisma.shopItem.findUnique({ where: { id: target.id } })).toMatchObject({ version: 1, priceCoins: 20 });
});
