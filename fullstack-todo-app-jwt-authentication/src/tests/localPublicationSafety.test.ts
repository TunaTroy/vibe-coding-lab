import { assertLocalDatabaseIdentity, assertLocalPublicationUrl, isLoopbackHost } from '../curriculum/localPublicationSafety';

describe('local publication identity safety', () => {
  it.each(['127.0.0.1', '127.0.0.1/32', '127.10.20.30', '127.10.20.30/32',
    '::1', '::1/128', '0:0:0:0:0:0:0:1', '0000:0000:0000:0000:0000:0000:0000:0001/128'])
  ('accepts a loopback host: %s', address => {
    expect(isLoopbackHost(address)).toBe(true);
    expect(() => assertLocalDatabaseIdentity({ database: 'todo_app', schema: 'public', port: 5432, address })).not.toThrow();
  });

  it.each(['127.0.0.0/8', '127.0.0.1/24', '127.0.0.1/31', '127.0.0.1/128', '::1/64', '::/0',
    '::1/32', '::1/129', '::1/', '::1/0128', '::1/128/128', '::', '::2', '::ffff:127.0.0.1',
    '::ffff:7f00:1', 'fe80::1', '2001:db8::1/128', '192.168.1.1/32', '10.0.0.1', '0.0.0.0',
    '128.0.0.1', '127.0.0.256', '127.1', '2130706433', '127.000.0.1', '[::1]', '::1%lo0',
    'localhost', ' ::1', '::1 ', '', null, undefined])
  ('rejects non-loopback, network or malformed input: %s', address => {
    expect(isLoopbackHost(address)).toBe(false);
  });

  it('checks database, schema and port independently of a valid loopback address', () => {
    const valid = { database: 'todo_app', schema: 'public', port: 5432, address: '::1/128' };
    for (const patch of [{ database: 'production' }, { database: 'todo_app_coin_test_123' },
      { schema: 'private' }, { port: 5433 }, { address: '10.0.0.1/32' }, { address: null }]) {
      expect(() => assertLocalDatabaseIdentity({ ...valid, ...patch })).toThrow('identity mismatch');
    }
  });

  it('enforces the literal local URL and rejects connection overrides', () => {
    expect(assertLocalPublicationUrl('postgresql://localhost:5432/todo_app?schema=public').hostname).toBe('localhost');
    for (const url of ['postgresql://example.com:5432/todo_app', 'postgresql://localhost:5433/todo_app',
      'postgresql://localhost:5432/test', 'postgresql://localhost:5432/todo_app?schema=private',
      'postgresql://localhost:5432/todo_app?host=example.com', 'postgresql://localhost:5432/todo_app#fragment']) {
      expect(() => assertLocalPublicationUrl(url)).toThrow();
    }
  });
});
