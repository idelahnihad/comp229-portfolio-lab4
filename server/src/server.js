import mongoose from 'mongoose';
import app from './app.js';
import { assertProductionConfig, config } from './config.js';
import { connectDatabase } from './db.js';

let server;

async function start() {
  try {
    assertProductionConfig();
    await connectDatabase();
    server = app.listen(config.port, () => {
      console.log(`Portfolio API listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Unable to start the server. Check MongoDB and your environment settings.', error);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Closing server connections...`);
  if (server) server.close();
  await mongoose.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
