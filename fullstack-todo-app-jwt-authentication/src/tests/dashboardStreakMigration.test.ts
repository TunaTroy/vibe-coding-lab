import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../config/prisma';

it('upgrades the previous schema without losing streak, Freeze, or milestone receipts', async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  if (url.hostname !== 'localhost' || url.port !== '5432' ||
      !/^\/todo_app_coin_test_\d+$/.test(url.pathname) || (url.searchParams.get('schema') ?? 'public') !== 'public') {
    throw new Error('Use an isolated local PostgreSQL test database.');
  }
  const [actual] = await prisma.$queryRaw<Array<{ database: string; address: string; schema: string; port: number }>>
    `SELECT current_database() AS database, inet_server_addr()::text AS address, current_schema() AS schema, inet_server_port() AS port`;
  expect(actual).toMatchObject({ database: url.pathname.slice(1), schema: 'public', port: 5432 });
  expect(['::1/128', '127.0.0.1/32']).toContain(actual.address);

  const schema = `phase4_${randomUUID().replace(/-/g, '')}`;
  url.searchParams.set('schema', schema);
  const temp = mkdtempSync(join(tmpdir(), 'phase4-prisma-'));
  const original = resolve(__dirname, '../../prisma');
  const migration = '20261126000000_dashboard_streak_state';
  const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  const migrate = () => execFileSync(process.execPath, [
    require.resolve('prisma'), 'migrate', 'deploy', '--schema', join(temp, 'schema.prisma'),
  ], { env: { ...process.env, DATABASE_URL: url.toString() }, stdio: 'pipe', timeout: 25_000 });

  try {
    cpSync(join(original, 'schema.prisma'), join(temp, 'schema.prisma'));
    cpSync(join(original, 'migrations'), join(temp, 'migrations'), {
      recursive: true, filter: source => !source.endsWith(migration),
    });
    expect(readdirSync(join(temp, 'migrations'))).not.toContain(migration);
    migrate();
    const { id } = await db.user.create({ data: { email: 'migration@test.local', coinBalance: 131, streakFreezeCount: 2 } });
    const empty = await db.user.create({ data: { email: 'empty@test.local' } });
    await db.dailyActivity.createMany({ data: [
      { userId: id, date: new Date('2026-11-01'), attempts: 1, xp: 80 },
      { userId: id, date: new Date('2026-11-02'), freezeUsed: true },
      { userId: id, date: new Date('2026-11-03'), checkedIn: true },
      { userId: id, date: new Date('2026-11-04'), attempts: 1, xp: 90 },
      { userId: id, date: new Date('2026-11-09'), attempts: 1, xp: 100 },
    ] });
    const receipt = await db.coinTransaction.create({ data: {
      userId: id, amount: 25, reason: 'Existing milestone', source: 'MILESTONE',
      referenceId: 'streak-7', rewardKey: `MILESTONE:${id}:streak-7`,
    } });

    cpSync(join(original, 'migrations', migration), join(temp, 'migrations', migration), { recursive: true });
    migrate();
    migrate();

    expect(await db.streakState.findUnique({ where: { userId: id } })).toMatchObject({
      lastActiveDate: new Date('2026-11-09'), currentCount: 1, longestCount: 3, freezeBalance: 2, totalXp: 270,
    });
    expect(await db.streakState.findUnique({ where: { userId: empty.id } })).toMatchObject({
      lastActiveDate: null, currentCount: 0, totalXp: 0,
    });
    expect(await db.userMilestone.findMany({ where: { userId: id } })).toEqual([{
      userId: id, milestoneId: 'streak-7', rewardKey: receipt.rewardKey, claimedAt: receipt.createdAt,
    }]);
    expect(await db.user.findUnique({ where: { id } })).toMatchObject({ coinBalance: 131 });
    expect(await db.coinTransaction.findMany({ where: { userId: id } })).toEqual([receipt]);
    expect(await db.milestone.count()).toBe(6);
  } finally {
    await db.$disconnect();
    rmSync(temp, { recursive: true, force: true });
    // The schema identifier is generated locally and lives only in the verified disposable database.
    await prisma.$executeRaw`DROP SCHEMA IF EXISTS ${Prisma.raw(`"${schema}"`)} CASCADE`;
  }
}, 50_000);
