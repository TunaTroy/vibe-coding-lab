process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://localhost/unused';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'boundary-unit-test-secret';

import request from 'supertest';
import { app } from '../app';

describe('production same-origin boundary', () => {
  const oldMode = process.env.NODE_ENV;
  beforeAll(() => { process.env.NODE_ENV = 'production'; });
  afterAll(() => { process.env.NODE_ENV = oldMode; });

  it('rejects cross-origin login writes before validation or database access', async () => {
    const response = await request(app).post('/auth/login').set('Host', 'academy.example').set('Origin', 'https://attacker.example').send({});
    expect(response.status).toBe(403);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('accepts same-origin requests through to input validation', async () => {
    const response = await request(app).post('/auth/register').set('Host', 'academy.example').set('Origin', 'https://academy.example').send({});
    expect(response.status).toBe(400);
  });

  it('rejects browser cross-site writes even when Origin is absent', async () => {
    const response = await request(app).post('/auth/logout').set('Host', 'academy.example').set('Sec-Fetch-Site', 'cross-site');
    expect(response.status).toBe(403);
  });

  it('keeps health available without a browser Origin header', async () => {
    expect((await request(app).get('/health')).status).toBe(200);
  });
});
