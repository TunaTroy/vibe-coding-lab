import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  availableDecisions, canUseShop, formatNumber, formatShopDate, giftAvailability, itemDraft, validateShopDraft,
} from "./shopModel.js";
import { runShopAction } from "./useShopAction.js";

const require = createRequire(import.meta.url);
const Module = require("node:module");

function load(relativePath, imports = {}) {
  const filename = fileURLToPath(new URL(relativePath, import.meta.url));
  const code = buildSync({
    entryPoints: [filename], bundle: true, write: false, format: "cjs", platform: "node", jsx: "automatic",
    external: ["react", "react/jsx-runtime", "react-router-dom", ...Object.keys(imports).filter(key => key !== "react-router-dom")],
    define: { "import.meta.env.PROD": "true", "import.meta.env.VITE_API_URL": '""', "import.meta.env.BASE_URL": '"/"' },
  }).outputFiles[0].text;
  const compiled = new Module(filename);
  compiled.filename = filename;
  compiled.paths = Module._nodeModulePaths(dirname(filename));
  const original = compiled.require.bind(compiled);
  compiled.require = name => Object.hasOwn(imports, name) ? imports[name] : original(name);
  compiled._compile(code, filename);
  return compiled.exports;
}

const service = load("../../services/shopService.js");
const { ShopError } = load("./ShopUi.jsx");
const Card = load("./ShopItemCard.jsx").default;
const History = load("./ShopRedemptionHistory.jsx").default;
const Tabs = load("./ShopTierTabs.jsx").default;
const item = {
  id: "gift/part", title: "<strong>Bộ sách</strong>", description: "<img src=x onerror=foo>",
  tier: "WEEK", priceCoins: 10, priceVnd: 10000, version: 3, emoji: "📘", iconKey: null,
  sortOrder: 0, active: true,
};
const row = {
  id: "order", status: "REQUESTED", tier: "WEEK", requestedAt: "2026-11-29T17:00:00Z", coinsSpent: 10,
  itemSnapshot: { title: item.title, priceCoins: 10, priceVnd: 10000 },
  rejectionReason: "<img src=x onerror=foo> 50.000 VND",
};
const policy = { tiers: { WEEK: { minVnd: 10000, maxVnd: 99000 } } };
const validDraft = { ...itemDraft(), title: " Bộ sách ", description: " Sổ tay nhỏ ", priceVnd: "10000", emoji: "📘" };

test("requests an offer with only ID, quote version, and retry UUID over the shared cookie API", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, options) => {
    calls.push([path, options]);
    return Response.json({ coins: 0, redemption: row }, { status: 201 });
  });
  const key = crypto.randomUUID();
  await service.requestShopItem(item, key);
  await service.cancelShopRequest(item.id);
  assert.equal(calls[0][0], "/api/shop/redemptions");
  assert.equal(calls[0][1].credentials, "include");
  assert.equal(calls[0][1].method, "POST");
  assert.deepEqual(JSON.parse(calls[0][1].body), { itemId: item.id, itemVersion: 3, requestId: key });
  assert.equal(calls[1][0], "/api/shop/redemptions/gift%2Fpart/cancel");
  assert.equal(calls[1][1].body, undefined);
});

test("loads all four tiers once and keeps opaque cursor values in both role-specific lists", async t => {
  const urls = [];
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(new URL(url, "https://test.invalid"));
    return Response.json({ items: [], next: null });
  });
  const cursor = "2026-11-29T17:00:00.000Z|abc";
  await service.getShopItems();
  await service.getShopHistory();
  await service.getShopHistory(cursor);
  await service.getAdminShopItems();
  await service.getShopQueue("APPROVED", cursor);
  await service.getShopQueue("");
  await service.getShopSummary();
  assert.deepEqual(urls.map(url => url.pathname), [
    "/api/shop/items", "/api/shop/redemptions", "/api/shop/redemptions",
    "/api/admin/shop/items", "/api/admin/shop/redemptions", "/api/admin/shop/redemptions", "/api/admin/shop/summary",
  ]);
  assert.equal(urls[1].search, "");
  assert.equal(urls[2].searchParams.get("before"), cursor);
  assert.deepEqual(Object.fromEntries(urls[4].searchParams), { status: "APPROVED", before: cursor });
  assert.equal(urls[5].search, "");
});

test("creates/edits an item, toggles an offer with its version, and sends reasons only for reject", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push([url, options.method, options.body && JSON.parse(options.body)]);
    return Response.json(item);
  });
  const { fields } = validateShopDraft(validDraft, policy);
  await service.saveShopItem(fields);
  await service.saveShopItem({ active: false }, item);
  await service.decideShopRequest("request/1", "approve");
  await service.decideShopRequest("request/1", "reject", "Chưa phù hợp");
  await service.decideShopRequest("request/1", "fulfill");
  assert.deepEqual(calls, [
    ["/api/admin/shop/items", "POST", fields],
    ["/api/admin/shop/items/gift%2Fpart", "PATCH", { active: false, version: 3 }],
    ["/api/admin/shop/redemptions/request%2F1/approve", "POST", undefined],
    ["/api/admin/shop/redemptions/request%2F1/reject", "POST", { reason: "Chưa phù hợp" }],
    ["/api/admin/shop/redemptions/request%2F1/fulfill", "POST", undefined],
  ]);
});

test("maps 503, conflicts, permission failures and validation without exposing server internals", async t => {
  const replies = [
    [503, { code: "SHOP_NOT_CONFIGURED", message: "raw" }],
    [409, { code: "SHOP_OFFER_CHANGED", message: "raw 10000 VND" }],
    [403, { message: "Forbidden." }],
    [400, { message: "raw", errors: { reason: ["Nhập lý do"] } }],
  ];
  t.mock.method(globalThis, "fetch", async () => {
    const [status, body] = replies.shift();
    return Response.json(body, { status });
  });
  for (const [status, message] of [
    [503, "Cửa hàng đang được chuẩn bị"], [409, /Thông tin quà đã đổi/],
    [403, "Bạn không có quyền dùng Cửa hàng."], [400, "Hãy kiểm tra các trường vừa nhập."],
  ]) {
    await assert.rejects(service.getShopItems(), error => {
      assert.equal(error.status, status);
      const shown = service.shopErrorMessage(error);
      if (typeof message === "string") assert.equal(shown, message);
      else assert.match(shown, message);
      if (status === 400) assert.deepEqual(error.errors.reason, ["Nhập lý do"]);
      return true;
    });
  }
});

test("shows a friendly network failure and avoids treating generic 503s as a configuration code", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  await assert.rejects(service.getShopItems(), error => {
    assert.equal(error.status, 0);
    assert.match(service.shopErrorMessage(error), /kết nối/i);
    return true;
  });
  const preparing = renderToStaticMarkup(createElement(ShopError, { error: { status: 503, code: "SHOP_NOT_CONFIGURED" }, retry() {} }));
  assert.match(preparing, /role="status"/);
  assert.match(preparing, /Cửa hàng đang được chuẩn bị/);
  assert.match(preparing, /Thử lại/);
  assert.equal(renderToStaticMarkup(createElement(ShopError, { error: null })), "");
  const generic = renderToStaticMarkup(createElement(ShopError, { error: { status: 503, message: "Bảo trì" }, variant: "dialog" }));
  assert.match(generic, /role="alert"/);
  assert.match(generic, /Bảo trì/);
});

test("makes progress and action availability agree at equality, zero quota, and low balance", () => {
  assert.deepEqual(giftAvailability(10, 10, 1), { affordable: true, canRequest: true, progress: 10 });
  assert.deepEqual(giftAvailability(20, 10, 0), { affordable: true, canRequest: false, progress: 10 });
  assert.deepEqual(giftAvailability(9, 10, 1), { affordable: false, canRequest: false, progress: 9 });
  assert.equal(giftAvailability(-1, 10, 1).progress, 0);
});

test("renders four labeled tabs and only mounts content for the selected tier", () => {
  const markup = renderToStaticMarkup(createElement(Tabs, { selected: "MONTH", onSelect() {} }, "Món quà"));
  for (const label of ["Tuần", "Tháng", "Quý", "Năm"]) assert.match(markup, new RegExp(label));
  assert.equal((markup.match(/aria-selected="true"/g) || []).length, 1);
  assert.equal((markup.match(/Món quà/g) || []).length, 1);
});

test("renders catalog titles and descriptions as text and excludes private prices", () => {
  const markup = renderToStaticMarkup(createElement(Card, { item, coins: 10, remaining: 1, onRequest() {} }));
  assert.match(markup, /&lt;strong&gt;Bộ sách/);
  assert.match(markup, /&lt;img src=x onerror=foo&gt;/);
  assert.match(markup, /Đủ Đô la Đạt/);
  assert.doesNotMatch(markup, /<img|VND|10\.000|disabled=""/);
  const insufficient = renderToStaticMarkup(createElement(Card, {
    item: { ...item, emoji: null, iconKey: "book" }, coins: 5, remaining: 1, onRequest() {},
  }));
  assert.match(insufficient, /Chưa đủ Đô la Đạt/);
  assert.match(insufficient, /disabled=""/);
});

test("shows cancel only for pending history and hides VND and admin reasons even if passed accidentally", () => {
  const render = (items, data = {}) => renderToStaticMarkup(createElement(History, {
    resource: { data: { items, ...data }, loading: false }, onCancel() {}, onNext() {}, onPrevious() {},
  }));
  const markup = render([row, ...["APPROVED", "FULFILLED", "REJECTED", "CANCELLED"].map(status => ({ ...row, id: status, status }))], { next: "cursor" });
  assert.equal(markup.match(/Hủy yêu cầu/g).length, 1);
  assert.match(markup, /Đã trao/);
  assert.match(markup, /Trang sau/);
  assert.doesNotMatch(markup, /VND|50\.000|10\.000|onerror/);
  assert.match(render([]), /Bạn chưa có yêu cầu đổi quà nào/);
});

test("guards navigation by audience and selects only valid admin transitions", () => {
  assert.equal(canUseShop("STUDENT", "STUDENT"), true);
  assert.equal(canUseShop("ADMIN", "ADMIN"), true);
  for (const [role, audience] of [["TEACHER", "TEACHER"], ["STUDENT", "ADMIN"], ["ADMIN", "STUDENT"], [null, "STUDENT"]]) {
    assert.equal(canUseShop(role, audience), false);
  }
  assert.deepEqual(availableDecisions("REQUESTED"), ["approve", "reject"]);
  assert.deepEqual(availableDecisions("APPROVED"), ["fulfill", "reject"]);
  for (const status of ["REJECTED", "CANCELLED", "FULFILLED", undefined]) assert.deepEqual(availableDecisions(status), []);
});

test("validates create and edit against bounds and distinguishes emoji and icon payloads", () => {
  const result = validateShopDraft(validDraft, policy);
  assert.deepEqual(result.errors, {});
  assert.equal(result.fields.title, "Bộ sách");
  assert.equal(result.fields.iconKey, null);
  const edit = validateShopDraft({ ...itemDraft(item), art: "icon", priceVnd: "99000", iconKey: "star" }, policy);
  assert.deepEqual(edit.errors, {});
  assert.equal(edit.fields.emoji, null);
  assert.equal(edit.fields.priceVnd, 99000);
  assert.equal(edit.fields.iconKey, "star");

  for (const [patch, field] of [
    [{ priceVnd: "9999" }, "priceVnd"], [{ priceVnd: "99001" }, "priceVnd"], [{ priceVnd: "10e3" }, "priceVnd"],
    [{ tier: "UNKNOWN" }, "tier"], [{ emoji: "hello" }, "emoji"], [{ art: "icon", iconKey: "invalid" }, "iconKey"],
    [{ title: " " }, "title"], [{ title: "a".repeat(81) }, "title"], [{ description: "" }, "description"],
    [{ description: "a".repeat(361) }, "description"], [{ sortOrder: "" }, "sortOrder"], [{ sortOrder: "2147483648" }, "sortOrder"],
  ]) assert.ok(validateShopDraft({ ...validDraft, ...patch }, policy).errors[field], field);
});

test("formats money and uses Vietnam date rather than the host clock", () => {
  assert.equal(formatNumber(1234567), "1.234.567");
  assert.match(formatShopDate("2026-11-29T17:00:00Z"), /30/);
  assert.match(formatShopDate("2026-11-29T16:59:00Z"), /29/);
});

test("suppresses a concurrent click and releases the guard after either success or failure", async () => {
  const lock = { current: false };
  let finish;
  const first = runShopAction(lock, () => new Promise(resolve => { finish = resolve; }));
  assert.equal(lock.current, true);
  await runShopAction(lock, () => assert.fail("duplicate submit"));
  finish("stored");
  assert.equal(await first, "stored");
  await assert.rejects(runShopAction(lock, async () => { throw new Error("failed"); }), /failed/);
  assert.equal(lock.current, false);
  assert.equal(await runShopAction(lock, async () => 3), 3);
});

test("gives every documented Shop domain failure a stable message", () => {
  const codes = [
    "SHOP_NOT_CONFIGURED", "SHOP_ACCOUNT_NOT_FOUND", "SHOP_FORBIDDEN", "SHOP_REQUEST_NOT_FOUND",
    "SHOP_ITEM_NOT_FOUND", "SHOP_ITEM_INACTIVE", "SHOP_OFFER_CHANGED", "SHOP_REQUEST_ID_REUSED",
    "SHOP_LIMIT_REACHED", "SHOP_INSUFFICIENT_COINS", "SHOP_STATUS_CONFLICT", "SHOP_ICON_REQUIRED",
    "SHOP_PRICE_INVALID", "SHOP_PRICE_LIMIT", "SHOP_OUTSIDE_TIER", "SHOP_TIERS_REQUIRED",
    "SHOP_TIER_INVALID", "SHOP_ACTIVE_ITEM_OUTSIDE_TIER",
  ];
  for (const code of codes) {
    const result = service.shopErrorMessage({ code, status: 409, message: "private server diagnostics" });
    assert.ok(result.length > 5, code);
    assert.notEqual(result, "private server diagnostics", code);
  }
  assert.equal(service.shopErrorMessage({ status: 500, message: "private server diagnostics" }),
    "Máy chủ đang bận. Hãy thử lại sau nhé.");
});

test("loads an existing icon offer without inventing an emoji and keeps its inactive flag", () => {
  const draft = itemDraft({ ...item, emoji: null, iconKey: "medal", active: false });
  assert.equal(draft.art, "icon");
  assert.equal(draft.emoji, "");
  assert.equal(draft.iconKey, "medal");
  assert.equal(draft.active, false);
  assert.equal(validateShopDraft({ ...draft, emoji: "🧩" }, policy).fields.emoji, null);
});

test("shows local catalogue photography for the matching demo title and tier", () => {
  const markup = renderToStaticMarkup(createElement(Card, {
    item: { ...item, title: "Bộ sticker bóng đá", tier: "WEEK" }, coins: 10, remaining: 1,
  }));
  assert.match(markup, /src="\/shop\/catalog\/football-stickers\.webp"/);
  assert.match(markup, /alt=""/);
  assert.doesNotMatch(markup, /priceVnd|VND/);
});

test("keeps the emoji fallback for custom or renamed items", () => {
  const markup = renderToStaticMarkup(createElement(Card, {
    item: { ...item, title: "Sticker do phụ huynh chọn", emoji: "⚽" }, coins: 10, remaining: 1,
  }));
  assert.match(markup, /⚽/);
  assert.doesNotMatch(markup, /\/shop\/catalog\//);
});

test("does not attach an image to an item with the same name at another tier", () => {
  const markup = renderToStaticMarkup(createElement(Card, {
    item: { ...item, title: "Bộ sticker bóng đá", tier: "MONTH", emoji: "⚽" }, coins: 10, remaining: 0,
  }));
  assert.match(markup, /Đã dùng hết hạn mức kỳ này/);
  assert.doesNotMatch(markup, /\/shop\/catalog\//);
});
