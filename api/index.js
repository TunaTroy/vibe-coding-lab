// Vercel Node function: local development still uses src/server.ts.
// The production build compiles Express first. Vercel traces these dependencies.
const { app } = require('../fullstack-todo-app-jwt-authentication/dist/app');
module.exports = app;
