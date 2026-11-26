import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const Module = require('node:module');

function loadModule(relativePath) {
  const filename = fileURLToPath(new URL(relativePath, import.meta.url));
  const output = buildSync({
    entryPoints: [filename], bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
    outfile: join(dirname(filename), 'outcomes-test-bundle.cjs'),
    external: ['react', 'react/jsx-runtime'], sourcemap: 'inline',
    define: { 'import.meta.env.PROD': 'true', 'import.meta.env.VITE_API_URL': '""' },
  });
  const compiled = new Module(filename);
  compiled.filename = filename;
  compiled.paths = Module._nodeModulePaths(dirname(filename));
  compiled._compile(output.outputFiles[0].text, filename);
  return compiled.exports;
}

const api = loadModule('../../services/dashboardService.js');
const { Activity, Milestones, Stats } = loadModule('./OutcomesSections.jsx');

function useStorage(t, storage) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });
}

test('keeps a pending Freeze ID through reloads and scopes it to each learner', t => {
  const entries = new Map();
  useStorage(t, {
    getItem: key => entries.get(key),
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  });
  const first = api.getFreezePurchaseId('learner');
  const second = api.getFreezePurchaseId('peer');
  assert.notEqual(first, second);
  assert.equal(api.getFreezePurchaseId('learner'), first);
  api.clearFreezePurchaseId('learner', second);
  assert.equal(api.getFreezePurchaseId('learner'), first);
  api.clearFreezePurchaseId('learner', first);
  assert.notEqual(api.getFreezePurchaseId('learner'), first);
  assert.equal(api.getFreezePurchaseId('peer'), second);
});

test('replaces malformed cached purchase IDs', t => {
  let stored = 'invalid';
  useStorage(t, { getItem: () => stored, setItem: (_key, value) => { stored = value; } });
  const requestId = api.getFreezePurchaseId('learner');
  assert.match(requestId, /^[\da-f-]{36}$/i);
  assert.equal(stored, requestId);
});

test('the Freeze dialog can obtain and clear a request ID with absent storage', t => {
  useStorage(t, undefined);
  const requestId = api.getFreezePurchaseId('learner');
  assert.match(requestId, /^[\da-f-]{36}$/i);
  assert.doesNotThrow(() => api.clearFreezePurchaseId('learner', requestId));
});

test('the Freeze dialog can obtain and clear a request ID when storage is denied', t => {
  useStorage(t, { getItem() { throw Error('Storage denied'); } });
  const requestId = api.getFreezePurchaseId('learner');
  assert.match(requestId, /^[\da-f-]{36}$/i);
  assert.doesNotThrow(() => api.clearFreezePurchaseId('learner', requestId));
});

test('dashboard requests send only the action inputs with the session cookie', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('{"ok":true}'));
  const id = crypto.randomUUID();
  for (const operation of [
    api.fetchDashboard(), api.checkIn(), api.buyStreakFreeze(id),
    api.claimMilestone('streak/7'), api.fetchOutcomesLeaderboard('month', 'time'),
  ]) {
    assert.deepEqual(await operation, { ok: true });
  }
  const calls = fetch.mock.calls.map(({ arguments: [path, options] }) =>
    [path, options.method, options.body, options.credentials]);
  assert.deepEqual(calls, [
    ['/api/dashboard', 'GET', undefined, 'include'],
    ['/api/streak/check-in', 'POST', undefined, 'include'],
    ['/api/streak/freeze/buy', 'POST', JSON.stringify({ requestId: id }), 'include'],
    ['/api/milestones/streak%2F7/claim', 'POST', undefined, 'include'],
    ['/api/leaderboard?period=month&metric=time', 'GET', undefined, 'include'],
  ]);
});

test('surfaces server conflicts and transport errors to the dashboard', async t => {
  t.mock.method(globalThis, 'fetch', async path => {
    if (path === '/api/dashboard') throw Error('Offline');
    return new Response('{"message":"Insufficient Coin"}', { status: 409 });
  });
  await assert.rejects(api.fetchDashboard(), { status: 0 });
  await assert.rejects(api.buyStreakFreeze(crypto.randomUUID()), { status: 409, message: 'Insufficient Coin' });
});

test('renders server-owned XP, price, and pending or completed check-in states', () => {
  const data = {
    today: '2026-11-26', coins: 99, streak: { current: 2, lastActiveDate: '2026-11-26' },
    level: { number: 3, xp: 550, current: 50, goal: 400, next: 350 },
    freeze: { balance: 1, price: 100 }, checkIn: { done: false, reward: 10 },
  };
  const show = (snapshot, pending = '') => renderToStaticMarkup(createElement(Stats, { data: snapshot, pending }));
  const live = show(data);
  assert.match(live, /550 XP/);
  assert.match(live, /Chưa đủ Đô la Đạt/);
  assert.match(live, /Điểm danh ngay/);
  assert.match(show(data, 'checkIn'), /Đang điểm danh/);
  assert.match(show({ ...data, checkIn: { ...data.checkIn, done: true } }), /disabled=""[^>]*>.*Đã điểm danh/);
});

test('renders the full heatmap and distinguishes a freeze from completed learning', () => {
  const today = '2026-11-26';
  const calendar = Array.from({ length: 90 }, (_, index) => {
    const date = new Date(Date.parse(today) + (index - 89) * 86_400_000).toISOString().slice(0, 10);
    return { date, attempts: 0, xp: 0, seconds: 0, checkedIn: index === 89, freezeUsed: index === 88 };
  });
  const markup = renderToStaticMarkup(createElement(Activity, {
    data: { today, calendar, summary: { activeDays: 1, seconds: 0, longest: 1 } },
  }));
  assert.equal((markup.match(/data-day=/g) ?? []).length, 90);
  assert.match(markup, /data-day="2026-11-25" data-intensity="0" data-check-in="false" data-freeze="true"/);
  assert.match(markup, /data-day="2026-11-26"[^>]*aria-pressed="true"/);
});

test('renders a claim action only for a ready milestone', () => {
  const markup = renderToStaticMarkup(createElement(Milestones, {
    pending: '', milestones: ['ready', 'locked', 'claimed'].map((status, index) => ({
      id: `streak-${index + 1}`, status, kind: 'streak', title: `Mốc ${index + 1}`, goal: index + 1, reward: 25, progress: 1,
    })),
  }));
  assert.equal((markup.match(/Nhận thưởng/g) ?? []).length, 1);
  assert.match(markup, /Đã nhận/);
});
