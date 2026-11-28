import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create({ instance: { dbName: 'portfolio_cypress' } });
let server;

try {
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGO_URI: mongo.getUri(),
    JWT_SECRET: 'isolated-cypress-signing-secret',
    CLIENT_ORIGIN: 'http://127.0.0.1:7104',
    ADMIN_EMAIL: 'lab-admin@example.com',
    ADMIN_PASSWORD: 'LabAdmin123!',
  });

  const [{ default: app }, { connectDatabase }, { seedAdmin }] = await Promise.all([
    import('../src/app.js'),
    import('../src/db.js'),
    import('../src/seedAdmin.js'),
  ]);
  await connectDatabase();
  await seedAdmin();
  server = app.listen(7104, '127.0.0.1');
  await once(server, 'listening');

  const root = fileURLToPath(new URL('../../', import.meta.url));
  const child = spawn(process.execPath, ['node_modules/cypress/bin/cypress', 'run', ...process.argv.slice(2)], {
    cwd: root,
    stdio: 'inherit',
  });
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? 1;
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}
