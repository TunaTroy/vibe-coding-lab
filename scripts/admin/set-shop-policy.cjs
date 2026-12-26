const path = require('node:path');
const backend = path.resolve(__dirname, '../../fullstack-todo-app-jwt-authentication');
require(path.join(backend, 'node_modules/ts-node')).register({
  project: path.join(backend, 'tsconfig.json'), transpileOnly: true,
});
const { PrismaClient } = require(path.join(backend, 'node_modules/@prisma/client'));
const { setShopPolicy } = require(path.join(backend, 'src/services/shopPolicy'));
const { shopPolicyInput } = require(path.join(backend, 'src/validators/shopValidators'));

async function applyShopPolicy(db, json) {
  return setShopPolicy(db, shopPolicyInput.parse(JSON.parse(json)));
}

async function main(args) {
  if (args.length !== 1 || !process.env.DATABASE_URL) {
    throw new Error('Usage: set an explicit DATABASE_URL and run node scripts/admin/set-shop-policy.cjs <policy-json>.');
  }
  const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
  try {
    console.log(JSON.stringify(await applyShopPolicy(db, args[0])));
  } finally {
    await db.$disconnect();
  }
}

module.exports = { applyShopPolicy };
if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    // Forward only domain messages. Prisma errors may include database connection details.
    const message = error.name === 'SyntaxError' || error.name === 'ZodError'
      ? 'Invalid Shop policy JSON.'
      : 'Could not apply Shop policy. Check the explicit DATABASE_URL, tier configuration and active catalog.';
    console.error(error.code?.startsWith('SHOP_') ? error.message : message);
    process.exitCode = 1;
  });
}
