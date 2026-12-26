const assert = require('node:assert/strict');
const path = require('node:path');
const catalog = require('../../frontend/src/components/shop/shopShowcase.json');
const backend = path.resolve(__dirname, '../../fullstack-todo-app-jwt-authentication');

const prices = {
  'football-stickers': 10000, yoyo: 35000, 'puzzle-cube': 65000,
  football: 159000, 'lake-puzzle': 249000, badminton: 499000,
  'marble-run': 1099000, microscope: 1490000, telescope: 1950000,
  bicycle: 3199000, keyboard: 3790000, tablet: 4290000,
};

async function main() {
  const url = new URL(process.env.DATABASE_URL || 'about:blank');
  const database = url.pathname.slice(1);
  assert(['postgresql:', 'postgres:'].includes(url.protocol) &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Chọn PostgreSQL local qua DATABASE_URL.');
  assert(/^(todo_app_coin_test_\d+|sun_academy_(?:[a-z0-9]+_)*(?:local|demo|test)(?:_[a-z0-9]+)*)$/.test(database),
    'Chọn database demo, local hoặc test có tên riêng.');
  assert.equal(url.searchParams.get('schema') ?? 'public', 'public', 'Chọn schema public.');

  require(path.join(backend, 'node_modules/ts-node')).register({
    project: path.join(backend, 'tsconfig.json'), transpileOnly: true,
  });
  const { PrismaClient } = require(path.join(backend, 'node_modules/@prisma/client'));
  const { readShopPolicy, quoteShopItem } = require(path.join(backend, 'src/services/shopPolicy'));
  const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  try {
    const [identity] = await db.$queryRaw`SELECT current_database() AS name, inet_server_addr()::text AS address, current_schema() AS schema`;
    assert.equal(identity.name, database);
    assert.equal(identity.schema, 'public');
    assert(['127.0.0.1/32', '::1/128'].includes(identity.address), 'Máy chủ phải lắng nghe trên loopback.');
    const created = await db.$transaction(async tx => {
      const policy = await readShopPolicy(tx, true);
      const data = catalog.map(({ key, title, tier, emoji, description }, sortOrder) => ({
        sampleKey: 'shop-showcase-' + key, title, tier, emoji, description, sortOrder,
        priceVnd: prices[key], priceCoins: quoteShopItem(policy, tier, prices[key]), active: true,
      }));
      const result = await tx.shopItem.createMany({ data, skipDuplicates: true });
      return result.count;
    });
    console.log(JSON.stringify({ database, created, skipped: catalog.length - created }));
  } finally {
    await db.$disconnect();
  }
}

main().catch(error => {
  const message = error instanceof assert.AssertionError ? error.message
    : error.code === 'SHOP_NOT_CONFIGURED' ? 'Hãy đặt chính sách Shop trên DB demo trước.'
    : error.code === 'SHOP_OUTSIDE_TIER' ? 'Khoảng giá của DB demo khác chính sách đã duyệt.'
    : 'Không nạp được danh mục. Kiểm tra kết nối local và migration Shop.';
  console.error(message);
  process.exitCode = 1;
});
