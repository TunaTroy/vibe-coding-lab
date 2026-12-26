const path = require('node:path');
const backend = path.resolve(__dirname, '../../fullstack-todo-app-jwt-authentication');
const { PrismaClient, Role } = require(path.join(backend, 'node_modules/@prisma/client'));
const { z } = require(path.join(backend, 'node_modules/zod'));

const argsSchema = z.tuple([z.string().trim().toLowerCase().email().max(254), z.nativeEnum(Role)]);

async function setRole(db, args) {
  const [email, role] = argsSchema.parse(args);
  return db.user.update({ where: { email }, data: { role }, select: { email: true, role: true } });
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Explicit DATABASE_URL required.');
  const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
  try {
    console.log(JSON.stringify(await setRole(db, process.argv.slice(2))));
  } finally {
    await db.$disconnect();
  }
}

module.exports = { setRole };
if (require.main === module) {
  main().catch(error => {
    const messages = {
      ZodError: 'Usage: node scripts/admin/set-role.cjs <email> <STUDENT|TEACHER|ADMIN>',
      P2025: 'User not found.',
    };
    console.error(messages[error.code || error.name] || 'Could not update role. Check the explicit database configuration.');
    process.exitCode = 1;
  });
}
