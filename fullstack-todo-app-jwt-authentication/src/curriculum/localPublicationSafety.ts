import { isIP } from 'net';

// PostgreSQL inet::text may include the host mask. Networks must never pass this gate.
export function isLoopbackHost(value: unknown): boolean {
  if (typeof value !== 'string' || value.includes('%')) return false;
  const parts = value.split('/');
  if (parts.length > 2) return false;
  const [address, prefix] = parts;
  const version = isIP(address);
  if (!version || (parts.length === 2 && prefix !== (version === 4 ? '32' : '128'))) return false;
  if (version === 4) return address.split('.')[0] === '127';
  // Canonicalize a syntactically validated IPv6 literal, including its expanded form.
  // IPv4-mapped IPv6, unspecified addresses and link-local addresses are not ::1.
  return new URL(`http://[${address}]/`).hostname === '[::1]';
}

export function assertLocalPublicationUrl(value: string): URL {
  const url = new URL(value);
  if (url.protocol !== 'postgresql:' || url.hostname !== 'localhost' || url.port !== '5432' ||
    url.pathname !== '/todo_app' || url.hash ||
    [...url.searchParams].some(([key, content]) => key !== 'schema' || content !== 'public')) {
    throw new Error('Refusing unexpected database target or connection overrides.');
  }
  return url;
}

export function assertLocalDatabaseIdentity(identity: {
  database: string; schema: string; port: number; address: string | null;
}) {
  if (identity.database !== 'todo_app' || identity.schema !== 'public' || identity.port !== 5432 ||
    !isLoopbackHost(identity.address)) throw new Error('Connected database identity mismatch.');
}
