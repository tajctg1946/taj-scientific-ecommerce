import { env, assertRequiredEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { ensureInitialAdmin } from './services/adminBootstrap.js';
import {
  getOrCreateSettings,
  seedInitialFaqsIfEmpty,
  seedInitialCategories,
  cleanupZeroDiscountPrices,
} from './services/settingsService.js';

async function startServer() {
  try {
    assertRequiredEnv();
    await connectDatabase();
    await getOrCreateSettings();
    await seedInitialFaqsIfEmpty();
    await seedInitialCategories();
    await cleanupZeroDiscountPrices();
    await ensureInitialAdmin();

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`[Server] Taj Scientific & Surgical API running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`[Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Server] Startup failed:', err.message);
    process.exit(1);
  }
}

startServer();
