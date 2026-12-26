import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { prisma } from '../config/prisma';

const migration = '20261130000000_shop_redemptions';
const source = resolve(__dirname, '../../prisma');
let localUrl: URL;

beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  expect([url.hostname, url.port, url.searchParams.get('schema') ?? 'public']).toEqual(['localhost', '5432', 'public']);
  expect(url.pathname).toMatch(/^\/todo_app_coin_test_\d+$/);
  const [db] = await prisma.$queryRaw<{ name: string; address: string; port: number; schema: string }[]>
    `SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
  expect(db).toMatchObject({ name: url.pathname.slice(1), port: 5432, schema: 'public' });
  expect(['::1/128', '127.0.0.1/32']).toContain(db.address);
  localUrl = url;
});

afterAll(() => prisma.$disconnect());

test.each(['fresh', 'upgrade'] as const)('applies migration 13 on a %s guarded schema', async mode => {
  const schema = 'shop_' + randomUUID().replace(/-/g, '');
  const url = new URL(localUrl);
  url.searchParams.set('schema', schema);
  const workspace = mkdtempSync(join(tmpdir(), 'shop-prisma-'));
  const client = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  const migrations = (excludeNew: boolean) => cpSync(join(source, 'migrations'), join(workspace, 'migrations'), {
    recursive: true, filter: file => !excludeNew || !file.endsWith(migration),
  });
  const migrate = () => execFileSync(process.execPath, [
    require.resolve('prisma'), 'migrate', 'deploy', '--schema', join(workspace, 'schema.prisma'),
  ], { env: { ...process.env, DATABASE_URL: url.toString() }, stdio: 'pipe', timeout: 25000 });
  const appliedMigrations = async () => Number((await client.$queryRaw<{ count: bigint }[]>
    `SELECT count(*) FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`)[0].count);
  const originalBalances = async () => ({
    users: await client.user.findMany({ select: { id: true, coinBalance: true } }),
    ledger: await client.coinTransaction.findMany(),
  });

  try {
    cpSync(join(source, 'schema.prisma'), join(workspace, 'schema.prisma'));
    migrations(mode === 'upgrade');
    if (mode === 'upgrade') {
      migrate();
      expect(await appliedMigrations()).toBe(12);
      const user = await client.user.create({ data: { email: 'migration-shop@example.test', coinBalance: 37 } });
      await client.coinTransaction.create({ data: {
        userId: user.id, amount: 37, reason: 'Legacy fixture', rewardKey: 'TEST:PRE_SHOP',
      } });
      const before = await originalBalances();
      cpSync(join(source, 'migrations', migration), join(workspace, 'migrations', migration), { recursive: true });
      migrate();
      expect(await originalBalances()).toEqual(before);
    } else {
      expect(migrate().toString()).toContain('Applying migration');
      expect(await originalBalances()).toEqual({ users: [], ledger: [] });
    }

    expect(await appliedMigrations()).toBe(13);
    expect(migrate().toString()).toContain('No pending migrations');
    expect(await client.shopSettings.count()).toBe(0);
    expect(await client.shopTierPolicy.count()).toBe(0);
    expect(await client.shopItem.count()).toBe(0);
    expect(await client.shopRedemption.count()).toBe(0);
    await expect(client.shopSettings.create({ data: { id: 2, coinsPer1000Vnd: 1 } })).rejects.toThrow(/shop_settings_singleton_check/);
  } finally {
    await client.$disconnect();
    // The schema name is generated above on the verified disposable local DB.
    await prisma.$executeRawUnsafe('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
    rmSync(workspace, { recursive: true, force: true });
  }
}, 60000);

it('contains only additive schema operations and no catalog data', () => {
  const sql = readFileSync(join(source, 'migrations', migration, 'migration.sql'), 'utf8');
  expect(sql).not.toMatch(/^\s*(?:DROP|DELETE|TRUNCATE|UPDATE|INSERT)\b|\bRENAME\b/im);
  expect(sql.match(/^CREATE TABLE/gm)).toHaveLength(4);
  expect(sql.match(/^CREATE TYPE/gm)).toHaveLength(2);
});
