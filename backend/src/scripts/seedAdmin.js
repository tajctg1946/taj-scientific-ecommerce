import { assertRequiredEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ensureInitialAdmin } from '../services/adminBootstrap.js';
import { getOrCreateSettings, seedInitialFaqsIfEmpty } from '../services/settingsService.js';

async function run() {
  try {
    assertRequiredEnv();
    await connectDatabase();
    await getOrCreateSettings();
    await seedInitialFaqsIfEmpty();
    const result = await ensureInitialAdmin();
    console.log('[SeedAdmin] Result:', result);
  } catch (err) {
    console.error('[SeedAdmin] Error:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

run();
