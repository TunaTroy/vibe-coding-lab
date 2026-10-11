import 'dotenv/config';
import { createHash } from 'crypto';
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { spawnSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { level2DraftFile, loadLevel2Draft } from '../src/curriculum/presentSimpleLevel2Draft';
import { captureDatabaseState, canonical, digest, inspectLevel2Publication, publishLevel2Bank, verifyPublicationDelta } from '../src/curriculum/presentSimpleLevel2Publication';
import { assertLocalDatabaseIdentity, assertLocalPublicationUrl } from '../src/curriculum/localPublicationSafety';
import { verifyMigrationBytes } from '../src/curriculum/migrationIntegrity';
import { canonicalizeDumpChecks, CheckDefinition } from '../src/curriculum/restoreSchemaVerification';

const shaFile = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const save = (file: string, value: unknown) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const same = (a: unknown, b: unknown, message: string) => { if (canonical(a) !== canonical(b)) throw new Error(message); };

async function main() {
  const [action, file] = process.argv.slice(2);
  if (!['--check', '--backup', '--apply', '--verify'].includes(action) || !file) throw new Error('Use --check|--backup|--apply|--verify <plan.json>.');
  const url = assertLocalPublicationUrl(process.env.DATABASE_URL ?? '');
  const prisma = new PrismaClient();
  const bank = loadLevel2Draft(); // Always reload the approved disk source.
  const planFile = resolve(file);
  const receiptFile = planFile + '.backup.json';
  const pgEnv = { ...process.env, PGPASSWORD: decodeURIComponent(url.password) };
  const pgBase = ['-h', 'localhost', '-p', '5432', '-U', decodeURIComponent(url.username)];
  const pg = (exe: string, args: string[]) => {
    const result = spawnSync(join('C:/Program Files/PostgreSQL/18/bin', exe), args,
      { env: pgEnv, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    if (result.status !== 0) throw new Error(`${exe} failed: ${result.stderr}`);
    return result.stdout;
  };
  const schema = async (database: string, db: PrismaClient) => {
    const dump = pg('pg_dump.exe', [...pgBase, '-d', database, '--schema-only', '--no-owner', '--no-privileges'])
      .split(/\r?\n/).filter(line => !/^\\(un)?restrict /.test(line)).join('\n');
    const checks = await db.$queryRaw<CheckDefinition[]>`
      SELECT c.conname AS name, pg_get_constraintdef(c.oid, false) AS definition,
             pg_get_constraintdef(c.oid, true) AS "canonicalDefinition"
      FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
      WHERE n.nspname = 'public' AND c.contype = 'c' ORDER BY c.conname`;
    return canonicalizeDumpChecks(dump, checks);
  };
  try {
    const [identity] = await prisma.$queryRaw<Array<{ database: string; schema: string; address: string; port: number }>>`
      SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port`;
    assertLocalDatabaseIdentity(identity);
    const migrations = await prisma.$queryRaw<Array<{ migration_name: string; checksum: string; finished_at: Date | null; rolled_back_at: Date | null }>>`
      SELECT migration_name, checksum, finished_at, rolled_back_at FROM _prisma_migrations ORDER BY migration_name`;
    const directory = resolve(__dirname, 'migrations');
    const names = readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
    same(migrations.map(row => row.migration_name), names, 'Migration inventory mismatch.');
    const migrationEvidence = migrations.map(row => {
      if (!row.finished_at || row.rolled_back_at) throw new Error(`Migration not cleanly applied: ${row.migration_name}`);
      const bytes = readFileSync(join(directory, row.migration_name, 'migration.sql'));
      const proof = verifyMigrationBytes(bytes, row.checksum, () => {
        const path = `fullstack-todo-app-jwt-authentication/prisma/migrations/${row.migration_name}/migration.sql`;
        const result = spawnSync('git', ['show', `HEAD:${path}`], { cwd: resolve(__dirname, '../..'), maxBuffer: 8 * 1024 * 1024 });
        return result.status === 0 ? result.stdout : null;
      });
      return { migration: row.migration_name, ...proof };
    });
    const tense = await prisma.tense.findUniqueOrThrow({ where: { code: 'PRESENT_SIMPLE' } });
    const level = await prisma.level.findUniqueOrThrow({ where: { tenseId_order: { tenseId: tense.id, order: 2 } } });
    const snapshot = () => prisma.$transaction(async tx => {
      await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
      return { plan: await inspectLevel2Publication(tx, level.id, bank), state: await captureDatabaseState(tx) };
    }, { isolationLevel: 'RepeatableRead', timeout: 30000 });
    if (action === '--check') {
      const current = await snapshot();
      const manifest = { target: 'localhost:5432/todo_app', identity, sourceSha256: shaFile(level2DraftFile), migrations: names, migrationEvidence, ...current };
      save(planFile, manifest);
      console.log(JSON.stringify({ target: manifest.target, identity, migrations: migrationEvidence, sourceSha256: manifest.sourceSha256,
        inserts: current.plan.inserts, updates: current.plan.updates, unpublishes: current.plan.unpublishes,
        existing: current.plan.existing.map(q => ({ id: q.id, code: q.code, difficulty: q.difficulty, published: q.published })),
        attempts: current.plan.attempts, references: current.plan.references, finalPublished: current.plan.finalPublished, planFile }, null, 2));
      return;
    }
    const manifest = read(planFile);
    same(manifest.target, 'localhost:5432/todo_app', 'Plan target mismatch.');
    same(manifest.plan.levelId, level.id, 'Plan Level mismatch.');
    same(manifest.sourceSha256, shaFile(level2DraftFile), 'Approved source file changed since dry run.');
    same(manifest.migrationEvidence, migrationEvidence, 'Migration evidence changed since dry run.');
    if (action === '--backup') {
      same(await snapshot(), { plan: manifest.plan, state: manifest.state }, 'Database drift before backup.');
      const stamp = new Date().toISOString().replace(/\D/g, '');
      const dump = join(dirname(planFile), `todo_app_pre_level2_${stamp}.dump`);
      const restoredDatabase = `todo_app_coin_restore_${stamp}`;
      pg('pg_dump.exe', [...pgBase, '-d', 'todo_app', '-Fc', '-f', dump]);
      const archiveList = pg('pg_restore.exe', ['-l', dump]);
      if (!archiveList.includes('TABLE DATA')) throw new Error('Backup archive has no table data.');
      pg('createdb.exe', [...pgBase, restoredDatabase]);
      pg('pg_restore.exe', [...pgBase, '-d', restoredDatabase, '--exit-on-error', dump]);
      const restoredUrl = new URL(url); restoredUrl.pathname = `/${restoredDatabase}`;
      const restored = new PrismaClient({ datasources: { db: { url: restoredUrl.toString() } } });
      try {
        const [actual] = await restored.$queryRaw<Array<{ database: string }>>`SELECT current_database() AS database`;
        same(actual.database, restoredDatabase, 'Restore target mismatch.');
        const restoredState = await captureDatabaseState(restored);
        same(restoredState, manifest.state, 'Full restore data comparison failed.');
        same(await snapshot(), { plan: manifest.plan, state: manifest.state }, 'Source drift during backup.');
        const sourceSchema = await schema('todo_app', prisma);
        same(await schema(restoredDatabase, restored), sourceSchema, 'Full restore schema comparison failed.');
        const receipt = { target: manifest.target, dump, dumpSha256: shaFile(dump), restoredDatabase,
          planSha256: shaFile(planFile), stateHash: digest(restoredState), schemaHash: digest(sourceSchema),
          schemaComparison: 'Exact schema dump with CHECK expressions rendered by pg_get_constraintdef(oid, true)',
          tables: restoredState.tables, restoredAndVerifiedAt: new Date().toISOString() };
        save(receiptFile, receipt);
        console.log(JSON.stringify(receipt, null, 2));
      } finally { await restored.$disconnect(); }
      return;
    }
    if (action === '--apply') {
      const receipt = read(receiptFile);
      same(receipt.target, manifest.target, 'Backup target mismatch.');
      same(receipt.planSha256, shaFile(planFile), 'Backup belongs to another plan.');
      same(receipt.dumpSha256, shaFile(receipt.dump), 'Backup archive changed.');
      same(receipt.stateHash, digest(manifest.state), 'Backup baseline mismatch.');
      const result = await publishLevel2Bank(prisma, bank, manifest.plan, manifest.state);
      save(planFile + '.result.json', result);
      console.log(JSON.stringify({ status: 'COMPLETED', target: manifest.target, inserted: result.plan.inserts,
        updated: result.plan.updates, unpublished: result.plan.unpublishes, counts: result.plan.finalPublished,
        protectedTablesUnchanged: true }, null, 2));
      return;
    }
    const current = await snapshot();
    verifyPublicationDelta(manifest.state, current.state, manifest.plan, bank);
    if (current.plan.inserts.length || current.plan.updates.length || current.plan.unpublishes.length) throw new Error('Publication is not idempotently complete.');
    save(planFile + '.verified.json', { verifiedAt: new Date().toISOString(), state: current.state, pendingChanges: 0 });
    console.log('PASS: read-only verification; exact planned delta; all protected records unchanged; 40 ready questions; repeat plan has zero writes.');
  } finally { await prisma.$disconnect(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Publication failed.'); process.exitCode = 1; });
