import { cpSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { migrationSha256, verifyMigrationBytes } from '../curriculum/migrationIntegrity';

describe('migration byte integrity', () => {
  const head = Buffer.from('-- Tiếng Việt\nCREATE TABLE example (id text);\n', 'utf8');
  const checksum = migrationSha256(head);
  const crlf = Buffer.from(head.toString('utf8').replace(/\n/g, '\r\n'));

  it('accepts exact bytes without requiring a committed migration', () => {
    const readHead = jest.fn(() => null);
    expect(verifyMigrationBytes(head, checksum, readHead).mode).toBe('EXACT_BYTES');
    expect(readHead).not.toHaveBeenCalled();
  });

  it('accepts only newline changes confirmed by exact Git HEAD bytes', () => {
    const result = verifyMigrationBytes(crlf, checksum, () => head);
    expect(result.mode).toBe('GIT_CONFIRMED_CRLF_LF_ONLY');
    expect(result.localSha256).not.toBe(checksum);
    expect(result.gitHeadSha256).toBe(checksum);
    expect(result.normalizedSha256).toBe(checksum);
    expect(verifyMigrationBytes(head, migrationSha256(crlf), () => crlf).mode).toBe('GIT_CONFIRMED_CRLF_LF_ONLY');
  });

  it('rejects missing HEAD and HEAD that differs from the stored checksum', () => {
    expect(() => verifyMigrationBytes(crlf, checksum, () => null)).toThrow('Git HEAD');
    expect(() => verifyMigrationBytes(crlf, checksum, () => Buffer.concat([head, Buffer.from('-- changed\n')]))).toThrow('Git HEAD');
    expect(() => verifyMigrationBytes(head, migrationSha256(crlf), () => head)).toThrow('Git HEAD');
  });

  it.each([
    ['SQL edit', Buffer.from(crlf.toString().replace('id text', 'id integer'))],
    ['comment edit', Buffer.concat([crlf, Buffer.from('-- extra\r\n')])],
    ['trailing space', Buffer.from(crlf.toString().replace(');', '); '))],
    ['missing final newline', crlf.subarray(0, -2)],
    ['BOM', Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), crlf])],
    ['lone CR', Buffer.from(crlf.toString().replace(/\r\n/g, '\r'))],
    ['invalid byte', Buffer.concat([crlf, Buffer.from([0xff])])],
  ])('rejects %s even alongside CRLF conversion', (_label, changed) => {
    expect(() => verifyMigrationBytes(changed as Buffer, checksum, () => head)).toThrow('beyond CRLF/LF');
  });

  it('rejects invalid stored hashes', () => {
    expect(() => verifyMigrationBytes(head, 'not-a-checksum', () => head)).toThrow('Invalid stored');
  });
});

describe('deploy source migration preflight', () => {
  const { verifySourceMigrations } = require('../../../scripts/deploy/database.cjs') as {
    verifySourceMigrations: (directory: string) => void;
  };
  const source = resolve(__dirname, '../../prisma/migrations');
  const lastMigration = '20261126000000_dashboard_streak_state';
  let directory: string;

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'deploy-migrations-'));
    cpSync(source, directory, { recursive: true });
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('accepts the 11 approved migrations and Prisma lock file', () => {
    expect(() => verifySourceMigrations(directory)).not.toThrow();
  });

  it('rejects an unknown migration with the same total count', () => {
    renameSync(join(directory, lastMigration), join(directory, '20261126000000_unknown'));
    expect(() => verifySourceMigrations(directory)).toThrow('Unexpected or missing source migration');
  });

  it('rejects a missing migration directory', () => {
    rmSync(join(directory, lastMigration), { recursive: true });
    expect(() => verifySourceMigrations(directory)).toThrow('Unexpected or missing source migration');
  });

  it.each(['missing', 'directory'])('rejects a migration.sql that is %s', (kind) => {
    const file = join(directory, lastMigration, 'migration.sql');
    rmSync(file);
    if (kind === 'directory') mkdirSync(file);
    expect(() => verifySourceMigrations(directory)).toThrow(`Missing migration.sql for ${lastMigration}`);
  });
});
