import { createHash } from 'crypto';

export const migrationSha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

// Byte-only normalization: remove CR only when immediately followed by LF.
// Do not decode/re-encode, trim whitespace, remove a BOM or normalize lone CR bytes.
export function normalizeMigrationNewlines(bytes: Buffer): Buffer {
  const output: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 13 && bytes[i + 1] === 10) continue;
    output.push(bytes[i]);
  }
  return Buffer.from(output);
}

export function verifyMigrationBytes(local: Buffer, databaseChecksum: string, readGitHead: () => Buffer | null) {
  if (!/^[a-f0-9]{64}$/.test(databaseChecksum)) throw new Error('Invalid stored migration checksum.');
  const localSha256 = migrationSha256(local);
  if (localSha256 === databaseChecksum) return { mode: 'EXACT_BYTES' as const, localSha256,
    databaseChecksum, localBytes: local.length };
  const head = readGitHead();
  if (!head || migrationSha256(head) !== databaseChecksum) {
    throw new Error('Migration mismatch: exact Git HEAD bytes must match the database checksum.');
  }
  const normalized = normalizeMigrationNewlines(local);
  if (!normalized.equals(normalizeMigrationNewlines(head))) {
    throw new Error('Migration mismatch: changes extend beyond CRLF/LF differences.');
  }
  return { mode: 'GIT_CONFIRMED_CRLF_LF_ONLY' as const, localSha256, databaseChecksum,
    gitHeadSha256: migrationSha256(head), normalizedSha256: migrationSha256(normalized),
    localBytes: local.length, gitHeadBytes: head.length };
}
