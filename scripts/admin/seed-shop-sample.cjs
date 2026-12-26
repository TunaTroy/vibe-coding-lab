const path = require('node:path');
const backend = path.resolve(__dirname, '../../fullstack-todo-app-jwt-authentication');
require(path.join(backend, 'node_modules/ts-node')).register({
  project: path.join(backend, 'tsconfig.json'), transpileOnly: true,
});
const { PrismaClient } = require(path.join(backend, 'node_modules/@prisma/client'));
const { readShopPolicy, quoteShopItem } = require(path.join(backend, 'src/services/shopPolicy'));

const samples = {
  WEEK: [['cards', 'Bộ thẻ bài', '🃏'], ['comic', 'Truyện tranh', '📚'], ['small-ball', 'Bóng nhỏ', '⚽']],
  MONTH: [['kit', 'Bộ lắp ráp cỡ vừa', '🧩'], ['football', 'Bóng đá size 5', '⚽'], ['backpack', 'Balo', '🎒']],
  QUARTER: [['robot', 'Bộ robot STEM', '🤖'], ['reader', 'Máy đọc sách', '📖'], ['headphones', 'Tai nghe', '🎧']],
  YEAR: [['bicycle', 'Xe đạp', '🚲'], ['tablet', 'Máy tính bảng', '💻'], ['large-kit', 'Bộ lắp ráp lớn', '🧱']],
};

async function seedShopSamples(db) {
  return db.$transaction(async tx => {
    const policy = await readShopPolicy(tx, true);
    const data = Object.entries(samples).flatMap(([tier, items]) => {
      const { minVnd, maxVnd } = policy.tiers[tier];
      return items.map(([key, title, emoji], index) => {
        const priceVnd = minVnd + Math.floor((maxVnd - minVnd) * index / 4);
        return {
          sampleKey: 'shop-sample-' + tier.toLowerCase() + '-' + key,
          tier, title: title + ' (mẫu)', emoji, priceVnd,
          description: 'Quà mẫu với giá minh họa. Quản trị viên cập nhật trước khi mở bán.',
          priceCoins: quoteShopItem(policy, tier, priceVnd),
          active: false, sortOrder: index,
        };
      });
    });
    const { count } = await tx.shopItem.createMany({ data, skipDuplicates: true });
    return { created: count, skipped: data.length - count };
  });
}

async function main(args) {
  if (args.length || !process.env.DATABASE_URL) {
    throw new Error('Explicit DATABASE_URL required.');
  }
  const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
  try {
    console.log(JSON.stringify(await seedShopSamples(db)));
  } finally {
    await db.$disconnect();
  }
}

module.exports = { seedShopSamples };
if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.code === 'SHOP_NOT_CONFIGURED'
      ? 'Set the Shop policy before seeding samples.'
      : 'Could not seed Shop samples. Check the explicit DATABASE_URL and omit arguments.');
    process.exitCode = 1;
  });
}
